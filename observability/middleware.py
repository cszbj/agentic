import time as _t, uuid
from starlette.middleware.base import BaseHTTPMiddleware
from loguru import logger

class TracingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        tid = request.headers.get("X-Trace-ID", str(uuid.uuid4())[:8])
        request.state.trace_id = tid
        start = _t.monotonic()
        logger.info(f"→ [{tid}] {request.method} {request.url.path}")
        response = await call_next(request)
        ms = int((_t.monotonic()-start)*1000)
        response.headers["X-Trace-ID"] = tid
        response.headers["X-Elapsed-Ms"] = str(ms)
        logger.info(f"← [{tid}] {response.status_code} {ms}ms")
        return response
