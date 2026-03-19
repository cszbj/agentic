import os

def get_llm(temperature: float = 0, max_tokens: int = 2000):
    try:
        from langchain_openai import ChatOpenAI as _ChatOpenAI
    except ImportError:
        from langchain_community.chat_models import ChatOpenAI as _ChatOpenAI
    return _ChatOpenAI(
        model=os.getenv("OPENAI_MODEL", "glm-4.5-air"),
        openai_api_key=os.getenv("OPENAI_API_KEY"),
        openai_api_base=os.getenv("OPENAI_API_BASE"),
        temperature=temperature,
        max_tokens=max_tokens,
    )

def small_llm():
    try:
        from langchain_openai import ChatOpenAI as _ChatOpenAI
    except ImportError:
        from langchain_community.chat_models import ChatOpenAI as _ChatOpenAI
    return _ChatOpenAI(
        model=os.getenv("OPENAI_MODEL","glm-4.5-air"),
        openai_api_key=os.getenv("OPENAI_API_KEY"),
        openai_api_base=os.getenv("OPENAI_API_BASE"),
        temperature=0, max_tokens=200)

def mid_llm():
    try:
        from langchain_openai import ChatOpenAI as _ChatOpenAI
    except ImportError:
        from langchain_community.chat_models import ChatOpenAI as _ChatOpenAI
    return _ChatOpenAI(
        model=os.getenv("OPENAI_MODEL","glm-4.5-air"),
        openai_api_key=os.getenv("OPENAI_API_KEY"),
        openai_api_base=os.getenv("OPENAI_API_BASE"),
        temperature=0, max_tokens=1000)

def large_llm():
    try:
        from langchain_openai import ChatOpenAI as _ChatOpenAI
    except ImportError:
        from langchain_community.chat_models import ChatOpenAI as _ChatOpenAI
    return _ChatOpenAI(
        model=os.getenv("OPENAI_MODEL","glm-4.5-air"),
        openai_api_key=os.getenv("OPENAI_API_KEY"),
        openai_api_base=os.getenv("OPENAI_API_BASE"),
        temperature=0, max_tokens=4000)
