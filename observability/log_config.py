import sys, os
from loguru import logger
from pathlib import Path

def setup_logging():
    logger.remove()
    level = os.getenv("LOG_LEVEL", "INFO").upper()
    Path("logs").mkdir(exist_ok=True)
    logger.add(sys.stdout, level=level, colorize=True,
               format="<green>{time:HH:mm:ss}</green> | <level>{level:<8}</level> | {message}")
    logger.add("logs/app.log", level="DEBUG", rotation="50 MB",
               retention="7 days", encoding="utf-8",
               format="{time:YYYY-MM-DD HH:mm:ss} | {level:<8} | {name}:{line} | {message}")
    logger.add("logs/error.log", level="ERROR", rotation="10 MB", retention="30 days", encoding="utf-8")
    logger.info("日志系统初始化完成")
