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
            a.className = 'btn-secondary';
            a.textContent = place;
            a.target = '_blank';
            a.rel = 'noopener';
            a.href = `https://wa.me/${POSTER_WHATSAPP}?text=${encodeURIComponent(POSTER_MESSAGE.replace('{place}', place))}`;
            posterBox.appendChild(a);
        });
    }
});
