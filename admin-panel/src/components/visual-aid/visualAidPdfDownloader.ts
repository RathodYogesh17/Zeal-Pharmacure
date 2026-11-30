import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Downloads the exact live Visual Aid DOM as a high-resolution, multi-page A4 PDF.
 * Captures all .zp-a4-page elements at 2.5x scale (300 DPI retina quality) for crisp vector-like text and images.
 * Completely bypasses any external backend/Vercel dependency.
 */
export const downloadClientVisualAidPdf = async (
  containerSelector: string = '.zp-va-document-wrapper',
  fileName: string = 'Visual-Aid.pdf'
): Promise<void> => {
  const container = document.querySelector(containerSelector);
  if (!container) {
    throw new Error('Visual Aid document container not found in DOM');
  }

  // Find all A4 pages (.zp-a4-page)
  const pages = Array.from(container.querySelectorAll<HTMLElement>('.zp-a4-page'));
  if (pages.length === 0) {
    throw new Error('No A4 pages found in Visual Aid document');
  }

  // 1. Wait for web fonts to be fully rendered
  if ('fonts' in document) {
    try {
      await (document as any).fonts.ready;
    } catch {
      // Ignore font readiness timeout
    }
  }

  // 2. Wait for all images inside the container to complete loading
  const images = Array.from(container.querySelectorAll<HTMLImageElement>('img'));
  await Promise.all(
    images.map((img) => {
      if (img.complete && img.naturalHeight !== 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        setTimeout(resolve, 2500); // 2.5s safeguard timeout
      });
    })
  );

  // 3. Scroll container / viewport to top so html2canvas doesn't calculate weird scroll offsets
  const scrollableViewport = container.closest<HTMLElement>('.zp-va-preview-viewport');
  const origScrollTop = scrollableViewport ? scrollableViewport.scrollTop : window.scrollY;
  const origScrollLeft = scrollableViewport ? scrollableViewport.scrollLeft : window.scrollX;
  if (scrollableViewport) {
    scrollableViewport.scrollTop = 0;
    scrollableViewport.scrollLeft = 0;
  } else {
    window.scrollTo(0, 0);
  }

  // 4. Temporarily reset zoom/scale transform on ancestor so html2canvas captures at exact natural 1:1 dimensions
  const transformedParent = container.closest<HTMLElement>('[style*="transform"]');
  const origTransform = transformedParent ? transformedParent.style.transform : '';
  const origTransition = transformedParent ? transformedParent.style.transition : '';
  if (transformedParent) {
    transformedParent.style.transition = 'none';
    transformedParent.style.transform = 'none';
    // Force browser reflow so layout metrics immediately update to 1:1
    void transformedParent.offsetHeight;
  }

  // Settle time for layout recalculation
  await new Promise((r) => setTimeout(r, 60));

  // Standard A4 dimensions in mm: 210 x 297
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  try {
    for (let i = 0; i < pages.length; i++) {
      const pageEl = pages[i];
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }

      // Capture at ultra-high resolution (2.5x scale = ~250-300 DPI crisp print quality)
      const canvas = await html2canvas(pageEl, {
        scale: 2.5,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#FFFFFF',
        logging: false,
        onclone: (clonedDoc) => {
          // Inject canvas-friendly overrides:
          // 1. Remove shadows/borders
          // 2. Override Tailwind/global img display: block so images don't push text down
          const style = clonedDoc.createElement('style');
          style.innerHTML = `
            .zp-a4-page {
              box-shadow: none !important;
              border-radius: 0 !important;
            }
            .zp-a4-page img {
              display: inline-block !important;
              vertical-align: middle !important;
            }
          `;
          clonedDoc.head.appendChild(style);
        },
      });

      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
    }

    pdf.save(fileName);
  } finally {
    // Restore parent transform and scroll
    if (transformedParent) {
      transformedParent.style.transform = origTransform;
      transformedParent.style.transition = origTransition;
    }
    if (scrollableViewport) {
      scrollableViewport.scrollTop = origScrollTop;
      scrollableViewport.scrollLeft = origScrollLeft;
    } else {
      window.scrollTo(origScrollLeft, origScrollTop);
    }
  }
};
