/* ==========================================================================
   COMPONENTE: Overlays
   Modais, painel de conta, diálogo de roteiro e notificações.
========================================================================== */

import { useEffect } from "react";

const OVERLAY_IDS = ["modal", "rmodal", "conta"];
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// A lógica de abrir/fechar fica em communityInteractions.js (atributo "hidden").
// Aqui só se complementa o foco: Tab preso no overlay aberto e foco devolvido ao fechar.
function useOverlayFocus() {
  useEffect(() => {
    const overlays = OVERLAY_IDS.map((id) => document.getElementById(id)).filter(Boolean);
    let lastOutside = null;
    const openers = new Map();

    const onFocusIn = (event) => {
      if (!overlays.some((el) => el.contains(event.target))) lastOutside = event.target;
    };

    const onKeyDown = (event) => {
      if (event.key !== "Tab") return;
      const open = overlays.find((el) => !el.hidden);
      if (!open) return;
      const items = Array.from(open.querySelectorAll(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!open.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const observer = new MutationObserver((records) => {
      records.forEach(({ target }) => {
        if (target.hidden) {
          const opener = openers.get(target);
          openers.delete(target);
          if (!opener || overlays.some((el) => !el.hidden)) return;
          // o feed é redesenhado ao abrir uma história: se o elemento original saiu do DOM, busca o equivalente
          const openId = opener.getAttribute?.("data-open");
          const same = document.contains(opener)
            ? opener
            : openId
              ? document.querySelector(`[data-open="${CSS.escape(openId)}"]`)
              : null;
          same?.focus();
        } else if (!openers.has(target)) {
          openers.set(target, lastOutside);
        }
      });
    });
    overlays.forEach((el) => observer.observe(el, { attributes: true, attributeFilter: ["hidden"] }));
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);
}

export default function Overlays() {
  useOverlayFocus();
  return (
    <>
      <div className="community-modal-overlay" id="modal" role="dialog" aria-modal="true" aria-label="História" hidden>
        <div className="community-hm" id="hm">
          <button className="community-hm__fechar" id="mx" aria-label="Fechar">✕</button>
          <div id="mc"></div>
        </div>
      </div>
      <div className="community-account-panel" id="conta" role="dialog" aria-modal="true" aria-label="Minha conta" hidden>
        <div className="community-account-panel__box" id="cbox"></div>
      </div>
      <div className="community-modal-overlay" id="rmodal" role="dialog" aria-modal="true" aria-label="Escolher roteiro" hidden>
        <div className="community-route-dialog">
          <button className="community-hm__fechar" id="rx" aria-label="Fechar">✕</button>
          <h3>Seus roteiros</h3>
          <div id="rlist"></div>
        </div>
      </div>
      <dialog className="community-dialog" id="dlg" aria-label="Janela">
        <div className="community-dialog__body" id="db"></div>
      </dialog>
      <div id="out">
        <div>
          <h2>Você saiu da conta</h2>
          <p>A comunidade é exclusiva para quem está logado.</p>
          <button className="community-button community-button--blue" id="login">Entrar novamente</button>
        </div>
      </div>
      <div className="community-toast" id="toast" role="status"></div>
    </>
  );
}
