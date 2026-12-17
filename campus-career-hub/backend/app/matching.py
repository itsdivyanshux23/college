import re


def match_skills(job_description: str, skill_names: list[str]) -> dict:
    """Return a transparent case-insensitive skill overlap score."""
    text = re.sub(r"\s+", " ", job_description.casefold())
    normalized = sorted({name.strip() for name in skill_names if name and name.strip()}, key=str.casefold)
    matched, missing = [], []
    for skill in normalized:
        pattern = r"(?<![a-z0-9+#.])" + re.escape(skill.casefold()) + r"(?![a-z0-9+#.])"
        (matched if re.search(pattern, text) else missing).append(skill)
    score = round((len(matched) / len(normalized)) * 100) if normalized else 0
    message = "Strong overlap — tailor your resume to the role." if score >= 75 else (
        "Good starting point — highlight matching skills and build the gaps." if score >= 40 else
        "Use the gaps as a learning checklist before applying."
    )
    return {"score": score, "matched": matched, "missing": missing, "message": message}
