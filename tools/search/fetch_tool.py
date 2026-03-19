import httpx, re
from langchain_core.tools import tool

async def fetch_page_content(url: str, timeout: int = 15) -> str:
    try:
        async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as c:
            r = await c.get(url, headers={"User-Agent":"Mozilla/5.0"})
            r.raise_for_status()
            t = r.text
            t = re.sub(r'<script[^>]*>.*?</script>','',t,flags=re.DOTALL)
            t = re.sub(r'<style[^>]*>.*?</style>','',t,flags=re.DOTALL)
            t = re.sub(r'<[^>]+>','',t)
            return re.sub(r'\s+',' ',t).strip()[:3000]
    except Exception:
        return ""

@tool
async def fetch_page(url: str) -> str:
    """抓取网页正文。适用：已知URL需完整内容。输入：完整URL。"""
    c = await fetch_page_content(url)
    return f"[fetch_page]\n来源：{url}\n\n{c}" if c else f"[fetch_page 失败] {url}"
