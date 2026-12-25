import { createContext, useContext, type ReactNode } from 'react';
import { DEFAULT_PORTFOLIO_CONTENT, type PortfolioContent } from '../data/portfolioData';

interface PortfolioContentContextValue {
  content: PortfolioContent;
}

const PortfolioContentContext = createContext<PortfolioContentContextValue>({
  content: DEFAULT_PORTFOLIO_CONTENT,
});

export function PortfolioContentProvider({ children }: { children: ReactNode }) {
  return (
    <PortfolioContentContext.Provider value={{ content: DEFAULT_PORTFOLIO_CONTENT }}>
      {children}
    </PortfolioContentContext.Provider>
  );
}

export function usePortfolioContent() {
  return useContext(PortfolioContentContext);
}
