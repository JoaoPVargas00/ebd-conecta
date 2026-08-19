import { useEffect, useState } from "react";

interface EventoInstalacao extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstalarApp() {
  const [evento, setEvento] = useState<EventoInstalacao | null>(null);
  const [aviso, setAviso] = useState(false);
  useEffect(() => {
    const ouvir = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalacao);
    };
    window.addEventListener("beforeinstallprompt", ouvir);
    return () => window.removeEventListener("beforeinstallprompt", ouvir);
  }, []);
  async function instalar() {
    if (evento) {
      await evento.prompt();
      await evento.userChoice;
      setEvento(null);
    } else setAviso(true);
  }
  return (
    <>
      <button className="botao-instalar" onClick={instalar}>
        📲 Instalar app
      </button>
      {aviso && (
        <div className="aviso-instalacao" onClick={() => setAviso(false)}>
          <b>Instalar no celular</b>
          <p>No Android: menu ⋮ do navegador → “Adicionar à tela inicial”.</p>
          <p>No iPhone: botão Compartilhar → “Adicionar à Tela de Início”.</p>
          <small>Toque aqui para fechar</small>
        </div>
      )}
    </>
  );
}
