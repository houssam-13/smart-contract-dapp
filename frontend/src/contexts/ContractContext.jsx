import { createContext, useState } from 'react';

export const ContractContext = createContext();

export const ContractProvider = ({ children }) => {
  const [contracts, setContracts] = useState([]);

  const addContract = (newContract) => {
    setContracts([...contracts, newContract]);
  };

  return (
    <ContractContext.Provider value={{ contracts, addContract }}>
      {children}
    </ContractContext.Provider>
  );
};