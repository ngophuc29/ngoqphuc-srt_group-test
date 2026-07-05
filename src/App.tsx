 
import { Toaster } from "sonner"
import { BrowserRouter,Route,Routes } from "react-router"
import Homepage from "./pages/Homepage"
import { NotFound } from "./pages/NotFound"
function App() {
  return (
    <div className="">
 
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  )
}

export default App