defmodule AlnaslSetup.Server.Busy do
  @moduledoc """
  What the setup server still has to do after it has answered: delayed actions (a restart, a reboot, a
  reset: `Py.later/2`) and the actions of timers that have fired (a confirm-or-revert). While one is open the
  server does not stop for being idle (`AlnaslSetup.Server.Idle`).
  """

  @doc "How many are open."
  def count, do: :atomics.get(counter(), 1)

  @doc "Runs `fun` in a process of its own, counted from before this returns until it ends, however it ends."
  def spawn_counted(fun) when is_function(fun, 0) do
    c = counter()
    :atomics.add(c, 1, 1)

    spawn(fn ->
      try do
        fun.()
      after
        :atomics.sub(c, 1, 1)
      end
    end)
  end

  defp counter do
    case :persistent_term.get(__MODULE__, nil) do
      nil ->
        :global.trans({__MODULE__, self()}, fn ->
          case :persistent_term.get(__MODULE__, nil) do
            nil ->
              c = :atomics.new(1, signed: true)
              :persistent_term.put(__MODULE__, c)
              c

            c ->
              c
          end
        end)

      c ->
        c
    end
  end
end
