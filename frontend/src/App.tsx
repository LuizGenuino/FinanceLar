import { BrowserRouter } from "react-router";
import RouterConfig from "./routers/RouterConfig";
import { Toaster } from "./components/ui/sonner";
import GlobalLoader from "./components/utils/GlobalLoader";

function App() {
  return (
    <>
      <GlobalLoader />
      <Toaster position="top-right"/>
      <BrowserRouter>
        <RouterConfig />
      </BrowserRouter>
    </>
  );
}

export default App;
