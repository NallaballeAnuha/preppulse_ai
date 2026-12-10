from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from .models import ResumeAnalysis, InterviewSession
from .services import extract_text_from_pdf, analyze_resume_with_ai, evaluate_interview_with_ai

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
        'username': user.username,
    }

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    email = request.data.get('email', '')

    if not username or not password:
        return Response({'error': 'Username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already exists.'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(username=username, email=email, password=password)
    return Response(get_tokens_for_user(user), status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([AllowAny])
def demo_login(request):
    user, created = User.objects.get_or_create(
        username='recruiter_demo',
        defaults={'email': 'demo@preppulse.com'}
    )
    if created:
        user.set_password('Demo@1234')
        user.save()
    return Response(get_tokens_for_user(user), status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def analyze_resume(request):
    pdf_file = request.FILES.get('resume')
    target_role = request.data.get('target_role', 'Software Developer')
    job_description = request.data.get('job_description', '')

    if not pdf_file or not job_description:
        return Response({'error': 'Both a PDF resume and job description are required.'}, status=status.HTTP_400_BAD_REQUEST)

    resume_text = extract_text_from_pdf(pdf_file)
    if not resume_text:
        return Response({'error': 'Could not read text from this PDF.'}, status=status.HTTP_400_BAD_REQUEST)

    ai_result = analyze_resume_with_ai(resume_text, target_role, job_description)

    analysis = ResumeAnalysis.objects.create(
        user=request.user,
        target_role=target_role,
        job_description=job_description,
        resume_text=resume_text,
        ats_score=ai_result.get('ats_score', 0),
        matched_skills=ai_result.get('matched_skills', []),
        missing_skills=ai_result.get('missing_skills', []),
        improvement_tips=ai_result.get('improvement_tips', []),
    )

    session = InterviewSession.objects.create(
        user=request.user,
        analysis=analysis,
        questions_and_answers=[{'question': q, 'user_answer': ''} for q in ai_result.get('interview_questions', [])]
    )

    return Response({
        'analysis_id': analysis.id,
        'session_id': session.id,
        'ats_score': analysis.ats_score,
        'matched_skills': analysis.matched_skills,
        'missing_skills': analysis.missing_skills,
        'improvement_tips': analysis.improvement_tips,
        'interview_questions': ai_result.get('interview_questions', [])
    }, status=status.HTTP_201_CREATED)
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_interview(request, session_id):
    try:
        session = InterviewSession.objects.get(id=session_id, user=request.user)
    except InterviewSession.DoesNotExist:
        return Response({'error': 'Interview session not found.'}, status=status.HTTP_404_NOT_FOUND)

    qa_list = request.data.get('answers', [])
    evaluation = evaluate_interview_with_ai(session.analysis.target_role, qa_list)

    evaluated = evaluation.get('evaluated_answers', [])
    total_points = sum(item.get('score', 0) for item in evaluated)
    max_points = len(evaluated) * 10
    percentage_score = round((total_points / max_points) * 100) if max_points > 0 else 0

    session.questions_and_answers = evaluated
    session.overall_score = percentage_score
    session.completed = True
    session.save()

    return Response({
        'overall_score': session.overall_score,
        'total_points': total_points,
        'max_points': max_points,
        'evaluated_answers': session.questions_and_answers
    }, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_dashboard(request):
    analyses = ResumeAnalysis.objects.filter(user=request.user).order_by('-created_at')[:10]
    interviews = InterviewSession.objects.filter(user=request.user, completed=True).order_by('created_at')[:10]

    return Response({
        'recent_analyses': [
            {
                'id': a.id,
                'target_role': a.target_role,
                'ats_score': a.ats_score,
                'date': a.created_at.strftime('%b %d, %Y')
            } for a in analyses
        ],
        'interview_history': [
            {
                'id': i.id,
                'role': i.analysis.target_role,
                'score': i.overall_score,
                'date': i.created_at.strftime('%b %d')
            } for i in interviews
        ]
    }, status=status.HTTP_200_OK)