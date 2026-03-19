from tools.search.search_tool import search_web
from tools.search.deep_search_tool import deep_search
from tools.search.fetch_tool import fetch_page
from tools.code.code_tool import execute_python
from tools.parse.file_tool import read_file
from tools.parse.report_tool import generate_report

ALL_TOOLS = [search_web, deep_search, fetch_page,
             execute_python, read_file, generate_report]
TOOL_MAP = {t.name: t for t in ALL_TOOLS}
