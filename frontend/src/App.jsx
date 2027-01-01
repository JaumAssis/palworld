import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

// O JOGO DE CARTAS (a antiga rota / e as telas dela: /shop, /mydecks, /game, /admin-login...) ESTÁ DESLIGADO.
// O código continua todo no projeto, em CardGameApp.jsx, mas fora do build. Para religar:
//   1. tire o comentário das duas linhas marcadas com "JOGO DE CARTAS" neste arquivo;
//   2. apague a linha com path="*", logo abaixo da segunda;
//   3. em vite.config.js, siga o comentário de PUBLIC_FILES, para as imagens dele voltarem ao site.
// As contas, os dados no banco e as rotas do servidor não foram mexidos.

// JOGO DE CARTAS: const CardGameApp = lazy(() => import('./CardGameApp'))

// Cada produto é baixado só ao abrir a rota dele.
const PalidleApp = lazy(() => import('./idle/PalidleApp'))
const LearningApp = lazy(() => import('./learning/LearningApp'))

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          {/* Palidle, o jogo idle: roteamento próprio em frontend/src/idle/. */}
          <Route path="/idle/*" element={<PalidleApp />} />
          {/* Produto à parte (trilha de Python), em frontend/src/learning/. Sem link na tela: só digitando /learning. */}
          <Route path="/learning/*" element={<LearningApp />} />
          {/* JOGO DE CARTAS: <Route path="/*" element={<CardGameApp />} /> */}
          <Route path="*" element={<Navigate to="/idle" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
