/**
 * Contact Band Click-to-Copy Email
 */
(function () {
  function initCopyEmail() {
    const buttons = document.querySelectorAll('[data-copy]');
    buttons.forEach((btn) => {
      const hint = btn.parentElement ? btn.parentElement.querySelector('[data-copy-hint]') : null;
      let timer = null;

      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy') || '';
        let copied = false;

        if (navigator.clipboard && window.isSecureContext) {
          try {
            await navigator.clipboard.writeText(value);
            copied = true;
          } catch (_) {
            copied = false;
          }
        }

        if (!copied) {
          const area = document.createElement('textarea');
          area.value = value;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          try {
            copied = document.execCommand('copy');
          } catch (_) {
            copied = false;
          }
          document.body.removeChild(area);
        }

        btn.classList.add('is-copied');
        if (hint) {
          hint.textContent = copied ? 'Copied to clipboard' : `Email: ${value}`;
        }

        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          btn.classList.remove('is-copied');
          if (hint) hint.textContent = 'Click the address to copy it';
        }, 2800);
      });
    });
  }

  window.PortfolioContact = {
    init: function () {
      initCopyEmail();
    }
  };
})();
