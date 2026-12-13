
import re


def prepare_markdown(content: str) -> str:
    """
    Prepare AI-generated Markdown content
    for future PDF conversion.
    """

    if not content or not content.strip():
        raise ValueError("Learning plan content is empty.")

    # Remove unnecessary leading and trailing spaces
    content = content.strip()

    # Normalize Windows and Unix line endings
    content = content.replace("\r\n", "\n")

    # Remove excessive blank lines
    content = re.sub(r"\n{3,}", "\n\n", content)

    return content
