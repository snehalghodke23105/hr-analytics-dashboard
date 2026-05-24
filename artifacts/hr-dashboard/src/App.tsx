import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/dashboard";
import AttritionAnalysis from "@/pages/attrition";
import RiskScores from "@/pages/risk-scores";
import Demographics from "@/pages/demographics";
import Salary from "@/pages/salary";
import Satisfaction from "@/pages/satisfaction";
import Employees from "@/pages/employees";
import StayInterviews from "@/pages/stay-interviews";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/attrition" component={AttritionAnalysis} />
      <Route path="/risk-scores" component={RiskScores} />
      <Route path="/demographics" component={Demographics} />
      <Route path="/salary" component={Salary} />
      <Route path="/satisfaction" component={Satisfaction} />
      <Route path="/employees" component={Employees} />
      <Route path="/stay-interviews" component={StayInterviews} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
