
import re


def remove_final_validation(markdown_content: str) -> str:
    """
    Remove the internal Final Validation section
    from the user-facing learning roadmap.
    """

    pattern = (
        r"(?ims)^\s{0,3}#{1,6}\s*"
        r"(?:\d+[.)]\s*)?Final\s+Validation\s*$"
        r".*?(?=^\s{0,3}#{1,6}\s+|\Z)"
    )

    cleaned_content = re.sub(
        pattern,
        "",
        markdown_content
    )

    return cleaned_content.strip()


def prepare_markdown(content: str) -> str:
    """
    Clean AI-generated Markdown before PDF conversion.
    """

    if not content or not content.strip():
        raise ValueError("Learning plan content is empty.")

    # Remove unnecessary leading and trailing spaces
    content = content.strip()

    # Normalize line endings
    content = content.replace("\r\n", "\n")

    # Remove internal Final Validation section
    content = remove_final_validation(content)

    # Remove excessive blank lines
    content = re.sub(r"\n{3,}", "\n\n", content)

    return content.strip()
