from app.matching import match_skills


def test_skill_match_is_case_insensitive():
    result = match_skills("We need Python and SQL experience", ["python", "SQL", "Docker"])
    assert result["score"] == 67
    assert result["matched"] == ["python", "SQL"]
    assert result["missing"] == ["Docker"]


def test_matcher_handles_empty_skill_list():
    result = match_skills("Python developer role", [])
    assert result["score"] == 0
    assert result["matched"] == []
    assert result["missing"] == []


def test_matcher_uses_word_boundaries():
    result = match_skills("JavaScript developer", ["Java", "JavaScript"])
    assert result["matched"] == ["JavaScript"]
    assert result["missing"] == ["Java"]
