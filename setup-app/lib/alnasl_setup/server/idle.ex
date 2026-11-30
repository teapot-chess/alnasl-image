defmodule AlnaslSetup.Server.Idle do
  @moduledoc """
  Stops the setup server when there has been nothing to do for a while (v7.7.4), so that its memory is free
  on a box that is only running the hall. `alnasl-setup.socket` keeps the port; the next request starts the
  service again.

  "Nothing to do" is all of: no open connection, no request for `:idle_ms`, no timer waiting (a network,
  resolution, screen or touch change that reverts unless somebody confirms it), and no delayed action or
  timer action still running (`Busy`). Stopping goes: tell the listener to take no more connections, look
  again, keep what a later run needs, stop. A connection that arrives from then on stays in the socket's
  queue (systemd holds the socket), and systemd starts the service for it.
  """
  use GenServer
  alias AlnaslSetup.Http
  alias AlnaslSetup.Server.{Busy, Py, State}

  @doc "Options: `:idle_ms`, `:http` (the listener's id), `:tick_ms`, `:exit` (a fun; default: stop the VM)."
  def start_link(opts), do: GenServer.start_link(__MODULE__, opts)

  def child_spec(opts), do: %{id: __MODULE__, start: {__MODULE__, :start_link, [opts]}}

  @impl true
  def init(opts) do
    idle = Keyword.fetch!(opts, :idle_ms)

    s = %{
      idle_ms: idle,
      http: Keyword.fetch!(opts, :http),
      tick_ms: Keyword.get(opts, :tick_ms, min(max(div(idle, 4), 100), 10_000)),
      exit: Keyword.get(opts, :exit, &stop_vm/0)
    }

    Process.send_after(self(), :tick, s.tick_ms)
    {:ok, s}
  end

  @impl true
  def handle_info(:tick, s) do
    if quiet?(s) and stop(s) do
      {:noreply, s}
    else
      Process.send_after(self(), :tick, s.tick_ms)
      {:noreply, s}
    end
  end

  def handle_info(_other, s), do: {:noreply, s}

  defp quiet?(s) do
    Http.open_connections(s.http) == 0 and Http.idle_ms(s.http) >= s.idle_ms and Busy.count() == 0 and
      not State.timers_waiting?()
  end

  # true: stopping. false: something came in after all; the listener carries on.
  defp stop(s) do
    if Http.drain(s.http) == {:ok, 0} and quiet?(s) do
      State.keep()
      Py.log("nothing asked for #{div(s.idle_ms, 1000)} s; stopping (alnasl-setup.socket starts it again)")
      s.exit.()
      true
    else
      Http.resume(s.http)
      false
    end
  end

  defp stop_vm, do: System.stop(0)
end
