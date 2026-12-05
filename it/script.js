document.addEventListener('DOMContentLoaded', () => {
    // VCard Data definition
    const vCardData = `BEGIN:VCARD
VERSION:3.0
N:;Quantum Code Technologies Ltd.;;;
FN:Quantum Code Technologies Ltd.
ORG:Quantum Code Technologies Ltd.
ADR;TYPE=work;CHARSET=UTF-8:;;Flat 3, Jackson Wharf, Adderley Road;Bishop's Stortford;Hertfordshire;CM23 3AX;United Kingdom
URL;TYPE=work:https://qc-tech.co.uk
EMAIL;TYPE=work,internet:hello@qc-tech.co.uk
TEL;TYPE=CELL:+393208378386
NOTE:Company Number 17317573
REV:2026-07-30T00:00:00Z
END:VCARD`;

    // Elements
    const btnSave = document.getElementById('btn-save');
    const btnShare = document.getElementById('btn-share');
    const btnQrToggle = document.getElementById('btn-qr-toggle');
    const qrContainer = document.getElementById('qr-container');

    // Determine card URL
    let cardUrl = window.location.href;
    // Fallback if opened locally via file protocol or local development, so the QR remains functional
    if (cardUrl.startsWith('file:') || cardUrl.includes('localhost') || cardUrl.includes('127.0.0.1')) {
        cardUrl = 'https://card.qc-tech.co.uk/it';
    }

    // 1. Download vCard Functionality
    btnSave.addEventListener('click', () => {
        try {
            const blob = new Blob([vCardData], { type: 'text/vcard;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'quantum_code_contact.vcf');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Errore nel download del vCard:', error);
            alert('Impossibile scaricare la scheda contatto direttamente. Clicca sui link per utilizzare le info.');
        }
    });

    // 2. Dynamic QR Code Rendering
    if (typeof QRCode !== 'undefined') {
        new QRCode(document.getElementById('qrcode'), {
            text: cardUrl,
            width: 160,
            height: 160,
            colorDark: '#0f172a',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.M
        });
    } else {
        // Fallback using public API if library fails to load
        const qrWrapper = document.querySelector('.qr-wrapper');
        if (qrWrapper) {
            qrWrapper.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(cardUrl)}" alt="QR Code" width="160" height="160">`;
        }
    }

    // 3. Toggle QR Code view
    btnQrToggle.addEventListener('click', () => {
        const isHidden = qrContainer.classList.toggle('hidden');
        btnQrToggle.classList.toggle('active', !isHidden);
        qrContainer.setAttribute('aria-hidden', isHidden);
        
        if (!isHidden) {
            setTimeout(() => {
                qrContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 150);
        }
    });

    // 4. Share / Copy Link Functionality
    btnShare.addEventListener('click', async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Quantum Code Technologies Ltd.',
                    text: 'Scheda di contatto digitale di Quantum Code Technologies Ltd.',
                    url: cardUrl
                });
            } catch (err) {
                if (err.name !== 'AbortError') {
                    console.error('Errore durante la condivisione:', err);
                }
            }
        } else {
            try {
                await navigator.clipboard.writeText(cardUrl);
                
                const originalText = btnShare.innerHTML;
                btnShare.innerHTML = `
                    <svg viewBox="0 0 24 24" width="18" height="18">
                        <path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                    Copiato!
                `;
                btnShare.classList.add('active');
                
                setTimeout(() => {
                    btnShare.innerHTML = originalText;
                    btnShare.classList.remove('active');
                }, 2000);
            } catch (err) {
                console.error('Errore nella copia del link:', err);
                alert('Copia questo link per condividere: ' + cardUrl);
            }
        }
    });

    // 5. Poster locations: pre-filled WhatsApp message to the UK business number
    // To add a location, add one entry to this array.
    const POSTER_LOCATIONS = ['Londra', "Bishop's Stortford"];
    const POSTER_WHATSAPP = '447754812247';
    const POSTER_MESSAGE = 'Ciao QC Tech, ho visto la vostra locandina a {place} e vorrei saperne di più.';
    const posterBox = document.getElementById('poster-locations');
    if (posterBox) {
        POSTER_LOCATIONS.forEach((place) => {
            const a = document.createElement('a');
            a.className = 'btn-secondary btn-poster';
            a.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 1 1 7.99 4.42zm8-17.43A11.3 11.3 0 0 0 12.05.75C5.82.75.75 5.82.75 12.04c0 1.99.52 3.93 1.51 5.65L.65 23.25l5.7-1.5a11.3 11.3 0 0 0 5.7 1.45h.01c6.23 0 11.29-5.07 11.3-11.3a11.2 11.2 0 0 0-3.31-7.99z"/></svg>';
            a.appendChild(document.createTextNode(place));
            a.target = '_blank';
            a.rel = 'noopener';
            a.href = `https://wa.me/${POSTER_WHATSAPP}?text=${encodeURIComponent(POSTER_MESSAGE.replace('{place}', place))}`;
            posterBox.appendChild(a);
        });
    }
});
