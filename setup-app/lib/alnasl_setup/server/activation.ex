defmodule AlnaslSetup.Server.Activation do
  @moduledoc """
  systemd socket activation (v7.7.4): `alnasl-setup.socket` holds 127.0.0.1:4041 and hands the listening
  socket to the service as file descriptor 3, named by LISTEN_FDS and LISTEN_PID. Without them (the tests, a
  start by hand) the server listens by itself, as before, and never stops for being idle.
  """

  @doc "The inherited listening socket's descriptor, or nil. Only when systemd meant this very process."
  def fd(env \\ &System.get_env/1, pid \\ System.pid()) do
    with ^pid <- env.("LISTEN_PID"),
         {n, ""} when n >= 1 <- Integer.parse(env.("LISTEN_FDS") || "") do
      3
    else
      _ -> nil
    end
  end

  @doc "ALNASL_SETUP_IDLE_SECONDS: how long without a request before the server stops. 0, unset or nonsense: never."
  def idle_seconds(env \\ &System.get_env/1) do
    case Integer.parse(env.("ALNASL_SETUP_IDLE_SECONDS") || "") do
      {n, ""} when n > 0 -> n
      _ -> 0
    end
  end
end
