from django.db import models
from django.contrib.auth.models import User

class ResumeAnalysis(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="analyses")
    target_role = models.CharField(max_length=150)
    job_description = models.TextField()
    resume_text = models.TextField()
    ats_score = models.IntegerField()
    matched_skills = models.JSONField(default=list)
    missing_skills = models.JSONField(default=list)
    improvement_tips = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.target_role} ({self.ats_score}%)"

class InterviewSession(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="interviews")
    analysis = models.ForeignKey(ResumeAnalysis, on_delete=models.CASCADE, related_name="sessions")
    questions_and_answers = models.JSONField(default=list)
    overall_score = models.IntegerField(default=0)
    completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Interview for {self.analysis.target_role} - Score: {self.overall_score}"