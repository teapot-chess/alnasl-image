defmodule AlnaslSetup.IdleTest do
  # v7.7.4: the setup server stops when idle (systemd's socket starts it again). Here: when it may and may not
  # stop, what it keeps, and the environment it reads. Inheriting the socket itself needs Linux: the :unix test.
  use ExUnit.Case, async: false
  import ExUnit.CaptureIO, only: [capture_io: 2]
  alias AlnaslSetup.{Http, Server, Sys}
  alias AlnaslSetup.Server.{Activation, Busy, Idle, Py, State}
  alias AlnaslSetup.Test.Box

  describe "the environment systemd gives" do
    test "fd 3 only when LISTEN_PID is this very process and LISTEN_FDS names a socket" do
      env = fn m -> &Map.get(m, &1) end
      assert Activation.fd(env.(%{"LISTEN_PID" => "42", "LISTEN_FDS" => "1"}), "42") == 3
      refute Activation.fd(env.(%{"LISTEN_PID" => "41", "LISTEN_FDS" => "1"}), "42")
      refute Activation.fd(env.(%{"LISTEN_PID" => "42", "LISTEN_FDS" => "0"}), "42")
      refute Activation.fd(env.(%{"LISTEN_PID" => "42"}), "42")
      refute Activation.fd(env.(%{}), "42")
    end

    test "the idle time: seconds, and never for 0, nothing or nonsense" do
      secs = fn v -> Activation.idle_seconds(fn _ -> v end) end
      assert secs.("300") == 300
      for v <- ["0", nil, "", "-5", "5m"], do: assert(secs.(v) == 0)
    end
  end

  describe "stopping when idle" do
    setup do
      Box.root!()
      Box.runner!(fn _ -> {0, ""} end)
      :ok
    end

    # a server on a free port whose "exit" tells the test instead of stopping the VM
    defp server(idle_seconds) do
      me = self()

      start_supervised!({Server, port: 0, idle_seconds: idle_seconds, idle_exit: fn -> send(me, :stopped) end})

      Server.port()
    end

    defp connect(port), do: :gen_tcp.connect(~c"127.0.0.1", port, [:binary, active: false])

    defp healthz(port) do
      {:ok, s} = connect(port)
      :ok = :gen_tcp.send(s, "GET /healthz HTTP/1.1\r\nHost: 127.0.0.1:#{port}\r\nConnection: close\r\n\r\n")
      {:ok, data} = :gen_tcp.recv(s, 0, 5000)
      :gen_tcp.close(s)
      data
    end

    test "it stops after the idle time, and from then on takes no connection itself" do
      port = server(0.3)
      assert healthz(port) =~ "200 OK"
      assert_receive :stopped, 5000

      # the connection waits in the socket's queue (on the box: for the next run), nobody answers it here
      {:ok, s} = connect(port)
      :ok = :gen_tcp.send(s, "GET /healthz HTTP/1.1\r\nHost: 127.0.0.1:#{port}\r\n\r\n")
      assert {:error, :timeout} = :gen_tcp.recv(s, 0, 1000)
      :gen_tcp.close(s)
    end

    test "requests keep it alive" do
      port = server(1.0)

      for _ <- 1..5 do
        assert healthz(port) =~ "200 OK"
        refute_receive :stopped, 400
      end

      assert_receive :stopped, 5000
    end

    test "an open connection keeps it, and its end lets it go" do
      port = server(0.3)
      {:ok, s} = connect(port)
      refute_receive :stopped, 1500
      assert Http.open_connections(Server) == 1
      :gen_tcp.close(s)
      assert_receive :stopped, 5000
    end

    test "a waiting timer (a change that reverts unless confirmed) keeps it" do
      server(0.2)
      me = self()
      State.timer(1.5, fn -> send(me, :reverted) end)
      assert State.timers_waiting?()
      refute_receive :stopped, 1200
      assert_receive :reverted, 3000
      assert_receive :stopped, 5000
      refute State.timers_waiting?()
    end

    test "a cancelled timer does not" do
      server(0.3)
      ref = State.timer(60, fn -> :ok end)
      State.cancel(ref)
      assert_receive :stopped, 5000
    end

    test "a delayed action (a reboot, a restart of the screen) keeps it until it has run" do
      server(0.2)
      me = self()

      Py.later(1.5, fn -> send(me, :ran) end)
      assert Busy.count() >= 1
      refute_receive :stopped, 1200
      assert_receive :ran, 3000
      assert_receive :stopped, 5000
    end

    test "an action that crashes does not leave it busy for ever" do
      before = Busy.count()

      capture_io(:stderr, fn ->
        pid = Busy.spawn_counted(fn -> exit(:boom) end)
        ref = Process.monitor(pid)
        assert_receive {:DOWN, ^ref, :process, _, _}, 2000
      end)

      assert Busy.count() == before
    end

    test "no inherited socket and no test seam: it never stops, whatever the idle time says" do
      start_supervised!({Server, port: 0, idle_seconds: 1, fd: nil})
      assert Enum.map(Supervisor.which_children(Server), &elem(&1, 0)) |> Enum.sort() == Enum.sort([State, Server])
    end

    test "it keeps what a later run wants, in a file read once" do
      server(60)
      State.put(:last_scan, "Wi-Fi scan test: 3 networks")
      State.put(:compact_since, 123.5)
      State.put(:last_page, {1.0, "/menu"})
      State.keep()
      assert File.exists?(Sys.path("/run/alnasl-setup.kept"))
      stop_supervised!(Server)

      server(60)
      assert State.get(:last_scan) == "Wi-Fi scan test: 3 networks"
      assert State.get(:compact_since) == 123.5
      refute State.get(:last_page)
      refute File.exists?(Sys.path("/run/alnasl-setup.kept"))
    end

    test "a damaged kept file is dropped, not fatal" do
      Box.put("/run/alnasl-setup.kept", "not a term")
      server(60)
      assert State.get(:last_scan) == nil
    end

    test "the idle watcher is a child only with an idle time" do
      server(0)
      refute Idle in Enum.map(Supervisor.which_children(Server), &elem(&1, 0))
    end
  end

  # what alnasl-setup.socket does, without systemd: a socket that listens already, handed over by descriptor
  @tag :unix
  test "a listening socket inherited by descriptor is served, on its own port" do
    Box.root!()
    {:ok, ls} = :gen_tcp.listen(0, [:binary, ip: {127, 0, 0, 1}, active: false])
    {:ok, port} = :inet.port(ls)
    {:ok, fd} = :prim_inet.getfd(ls)

    start_supervised!({Server, fd: fd, idle_seconds: 0})
    assert Server.port() == port

    {:ok, s} = :gen_tcp.connect(~c"127.0.0.1", port, [:binary, active: false])
    :ok = :gen_tcp.send(s, "GET /healthz HTTP/1.1\r\nHost: 127.0.0.1:#{port}\r\nConnection: close\r\n\r\n")
    assert {:ok, data} = :gen_tcp.recv(s, 0, 5000)
    assert data =~ "200 OK"
  end
end
