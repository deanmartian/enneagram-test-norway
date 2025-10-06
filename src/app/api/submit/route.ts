import { NextRequest, NextResponse } from 'next/server';
import { validateSubmission } from '@/lib/validation';
import { subscribeToNewsletter } from '@/lib/newsletter';
import { saveTestResult, generateSessionId, logAnalyticsEvent } from '@/lib/database';
import { computeScores } from '@/lib/scoring';
import type { SubmissionData } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: SubmissionData = await request.json();

    // Valider innkommende data
    const validation = validateSubmission(body);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: 'Ugyldig data', details: validation.errors },
        { status: 400 }
      );
    }

    const sessionId = generateSessionId();

    // Logger kun i development/staging
    if (process.env.NODE_ENV !== 'production') {
      console.log('📝 Submission received:', {
        timestamp: new Date().toISOString(),
        sessionId,
        hasEmail: !!body.email,
        hasAnswers: !!body.answers,
        answersCount: body.answers ? Object.keys(body.answers).length : 0,
        type: body.type || 'unknown'
      });
    }

    // Handle newsletter subscription
    if (body.type === 'newsletter' && body.email) {
      const result = await subscribeToNewsletter(body.email, sessionId);

      // Log analytics event
      await logAnalyticsEvent('newsletter_signup', sessionId, {
        email: body.email
      });

      if (!result.success) {
        return NextResponse.json(
          { error: result.error },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: result.message,
        data: result.data
      });
    }

    // Handle test result submission
    if (body.type === 'test_result' && body.answers) {
      const scores = computeScores(body.answers);
      const topType = (Object.entries(scores) as [string, number][]).reduce((a, b) =>
        a[1] > b[1] ? a : b
      )[0];

      const completionTime = 15; // TODO: Calculate actual completion time

      const result = await saveTestResult(
        sessionId,
        body.answers,
        scores,
        Number(topType) as any,
        completionTime
      );

      // Log analytics event
      await logAnalyticsEvent('test_completed', sessionId, {
        topType: Number(topType),
        completionTime,
        answersCount: Object.keys(body.answers).length
      });

      if (!result.success) {
        return NextResponse.json(
          { error: result.error },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        data: result.data
      });
    }

    // Default response for other submission types
    return NextResponse.json({
      success: true,
      message: 'Data mottatt'
    });

  } catch (error) {
    console.error('Error processing submission:', error);
    return NextResponse.json(
      { error: 'Intern serverfeil' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Metode ikke tillatt' },
    { status: 405 }
  );
}
