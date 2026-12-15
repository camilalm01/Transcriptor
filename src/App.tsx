import AppRoutes from "./app/routes/AppRoutes";
import UsabilityTestPanel from "./features/usability-test/components/UsabilityTestPanel";

function App() {
  return (
    <>
      <AppRoutes />
      {/* Solo en la rama de la prueba de usabilidad: invisible hasta activarla en /prueba. */}
      <UsabilityTestPanel />
    </>
  );
}

export default App;
