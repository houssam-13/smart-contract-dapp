// src/pages/TestReadContract.jsx
import React, { useState } from "react";
import { useBlockchain } from "@/hooks/useBlockchain";

export default function TestReadContract() {
  const { getContract } = useBlockchain();
  const [contractId, setContractId] = useState("");
  const [contractData, setContractData] = useState(null);
  const [error, setError] = useState("");

  const handleRead = async () => {
    try {
      setError("");
      const data = await getContract(contractId);
      setContractData(data);
    } catch (err) {
      console.error(err);
      setError("❌ Contract not found or error");
      setContractData(null);
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-4">Test getContract</h2>
      <input
        className="w-full p-2 border rounded mb-2"
        placeholder="Enter Contract ID"
        value={contractId}
        onChange={(e) => setContractId(e.target.value)}
      />
      <button
        onClick={handleRead}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Read Contract
      </button>

      {error && <p className="text-red-600 mt-2">{error}</p>}

      {contractData && (
        <div className="mt-4 p-4 border rounded bg-gray-100">
          <p><strong>Recipient:</strong> {contractData[0]}</p>
          <p>
            <strong>Amount:</strong>{" "}
            {Number(contractData[1]) / 1e18} ETH
          </p>
          <p><strong>IPFS Hash:</strong> {contractData[2]}</p>
        </div>
      )}
    </div>
  );
}
