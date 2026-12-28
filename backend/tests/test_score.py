from app.agent import Analysis, Requirement, score


def test_required_skills_weigh_double():
    analysis = Analysis(requirements=[
        Requirement(skill="Python", required=True, met=True, evidence="Python"),
        Requirement(skill="AWS", required=False, met=False, evidence=""),
    ])
    assert score({"analysis": analysis}) == {"score": 67, "missing": ["AWS"]}
