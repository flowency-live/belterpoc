import { Route, Switch } from "wouter";
import InsightsPage from "@/pages/InsightsPage";
import InsightArticlePage from "@/pages/InsightArticlePage";
import RegisterPage from "@/pages/RegisterPage";

function App() {
  return (
    <Switch>
      <Route path="/" component={InsightsPage} />
      <Route path="/insights/:slug" component={InsightArticlePage} />
      <Route path="/register" component={RegisterPage} />
      <Route>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-slate-900 mb-4">404</h1>
            <p className="text-slate-600">Page not found</p>
          </div>
        </div>
      </Route>
    </Switch>
  );
}

export default App;
