import type { NextRequest } from 'next/server';
import { renderHtmlToPdf } from '@voyzu/toolkit/pdf';

async function reportPdf(request: NextRequest, disposition: 'inline' | 'attachment') {
  try {
    // Render the same authenticated, unframed page as the printable HTML action.
    const printableUrl = new URL('/widgets/reports/all/printable', request.url);
    const response = await fetch(printableUrl, {
      headers: { cookie: request.headers.get('cookie') ?? '' },
      cache: 'no-store', redirect: 'manual',
    });
    if (!response.ok) {
      return Response.json({ message: 'Unable to load the printable report.' }, { status: 502 });
    }
    const pdf = await renderHtmlToPdf({ html: await response.text(), landscape: true });
    return new Response(pdf as BodyInit, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${disposition}; filename="all-widgets.pdf"`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    console.error('Widgets PDF error', error);
    return Response.json({ message: 'Unable to generate the PDF report.' }, { status: 500 });
  }
}

export const viewPdf = (request: NextRequest) => reportPdf(request, 'inline');
export const downloadPdf = (request: NextRequest) => reportPdf(request, 'attachment');
