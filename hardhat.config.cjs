require("@nomicfoundation/hardhat-toolbox");
require('dotenv').config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      },
      viaIR: false
    }
  },
  networks: {
    // Hardhat local network for testing
    hardhat: {
      chainId: 31337,
      gas: 8000000,
      gasPrice: 20000000000,
      accounts: {
        count: 10,
        accountsBalance: "10000000000000000000000" // 10000 ETH
      }
    },
    
    // IIT Bhilai blockchain network
    iitbhilaiBlockchain: {
      url: process.env.IITBH_RPC_URL || "http://10.10.0.60:8550",
      chainId: parseInt(process.env.CHAIN_ID) || 491002,
      accounts: [
          process.env.PRIVATE_KEY,
          process.env.PRIVATE_KEY_2 || process.env.PRIVATE_KEY  // Fallback to first if not set
      ],
      gas: parseInt(process.env.GAS_LIMIT) || 8000000,
      gasPrice: parseInt(process.env.GAS_PRICE) || 20000000000,
      timeout: 60000
    }
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  },
  mocha: {
    timeout: 40000
  }
};