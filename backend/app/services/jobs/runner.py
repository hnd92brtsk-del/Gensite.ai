from collections.abc import Callable
from threading import Lock, Thread


class JobRunner:
    def __init__(self) -> None:
        self._lock = Lock()
        self._active_runs: set[int] = set()
        self._processor: Callable[[int], None] | None = None

    def set_processor(self, processor: Callable[[int], None]) -> None:
        self._processor = processor

    def submit_run(self, run_id: int) -> bool:
        if self._processor is None:
            raise RuntimeError("Processor not configured")

        with self._lock:
            if run_id in self._active_runs:
                return False
            self._active_runs.add(run_id)

        thread = Thread(target=self._execute, args=(run_id,), daemon=True)
        thread.start()
        return True

    def _execute(self, run_id: int) -> None:
        try:
            if self._processor:
                self._processor(run_id)
        finally:
            with self._lock:
                self._active_runs.discard(run_id)
