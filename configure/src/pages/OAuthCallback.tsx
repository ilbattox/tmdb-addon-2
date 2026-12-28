import { useEffect } from "react";

const OAuthCallback = () => {
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const requestToken = urlParams.get('request_token');
    const code = urlParams.get('code');
    const error = urlParams.get('error');
    const errorDescription = urlParams.get('error_description');

    // Envia mensagem para a janela pai (popup)
    if (window.opener && !window.opener.closed) {
      if (error) {
        window.opener.postMessage({
          type: 'oauth_error',
          error: error,
          errorDescription: errorDescription || 'Authentication failed'
        }, window.location.origin);
      } else if (requestToken) {
        window.opener.postMessage({
          type: 'tmdb_oauth',
          requestToken: requestToken
        }, window.location.origin);
      } else if (code) {
        window.opener.postMessage({
          type: 'trakt_oauth',
          code: code
        }, window.location.origin);
      }
      // Fecha a janela após enviar a mensagem
      window.close();
    } else {
      // Se não há janela pai, provavelmente foi aberto diretamente
      // Redireciona para a página de configuração (mantém os parâmetros para fallback)
      const currentUrl = window.location.href;
      if (currentUrl.includes('/oauth-callback')) {
        // Se está na página de callback, redireciona para /configure mantendo os params
        const params = window.location.search;
        window.location.href = `/configure${params}`;
      }
    }
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-cyan-50">
      <div className="rounded-2xl border border-slate-200/80 bg-white/80 px-8 py-10 text-center shadow-xl backdrop-blur">
        <div className="mb-4 inline-block h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-b-primary"></div>
        <p className="text-lg font-medium text-slate-700">Processing authentication...</p>
      </div>
    </div>
  );
};

export default OAuthCallback;

