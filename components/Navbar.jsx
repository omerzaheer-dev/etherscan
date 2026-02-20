"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";

import axios from "axios";
import Link from "next/link";
import etherPng from "../public/eth.png";
import logo from "../public/logo.png";

export const Navbar = () => {
  const [price, setPrice] = useState([]);
  const [etherSupply, setEtherSupply] = useState([]);
  const [updatedPriceDate, setUpdatedPriceDate] = useState("");
  const [account, setAccount] = useState("");
  const [accountBalance, setAccountBalance] = useState("0");
  const [accountTxCount, setAccountTxCount] = useState("0");
  const [openModel, setOpenModel] = useState(false);
  const EtherScanApiKey = "F1Z77N8EPVI2QRVMWDFWRFCX88K27H6QHB";

  const getEtherPrice = async () => {
    try {
      const response = await axios.get(
        `https://api.etherscan.io/v2/api?chainid=1&module=stats&action=ethprice&apikey=${EtherScanApiKey}`,
      );
      setPrice(response.data.result);
      const timestamp = Number(response.data.result.ethusd_timestamp) * 1000;
      const date = new Date(timestamp);
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      const seconds = String(date.getSeconds()).padStart(2, "0");
      const newDate = `Updated: ${hours}:${minutes}:${seconds}`;
      setUpdatedPriceDate(newDate);
      const res = await axios.get(
        `https://api.etherscan.io/v2/api?chainid=1&module=stats&action=ethsupply&apikey=${EtherScanApiKey}`,
      );
      setEtherSupply(res.data.result);
    } catch (error) {
      console.error("Error fetching Ether price:", error);
    }
  };

  //lets write function to connect to metamask
  const checkIfAccountExist = async () => {
    try {
      // check if ethereum account exist
      if (!window.ethereum) {
        console.log("Please install MetaMask!");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });

      if (accounts.length) {
        setAccount(accounts[0]);
        console.log("Account connected:", accounts[0]);
        return accounts[0];
      } else {
        console.log("No accounts found - please connect your wallet");
      }
    } catch (error) {
      console.error("Error checking account existence:", error);
    }
  };

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        alert("Please install MetaMask!");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      setAccount(accounts[0]);
      console.log("Connected account:", accounts[0]);
      return accounts[0];
    } catch (error) {
      console.error("Error connecting wallet:", error);
    }
  };
  const fetchAccountBalance = useCallback(async () => {
    try {
      if (!window.ethereum || !account) return;

      const balance = await window.ethereum.request({
        method: "eth_getBalance",
        params: [account, "latest"],
      });
      const balanceInWei = BigInt(balance);
      const balanceInEth = (Number(balanceInWei) / 1e18).toFixed(4);
      setAccountBalance(balanceInEth);
      console.log("Account balance:", balance);
    } catch (error) {
      console.error("Error fetching account balance:", error);
    }
  }, [account]);

  const fetchAccountTransactions = useCallback(async () => {
    try {
      if (!account) {
        setAccountTxCount("0");
        return;
      }

      const response = await axios.get(
        `https://api.etherscan.io/v2/api?chainid=1&module=account&action=txlist&address=${account}&startblock=0&endblock=99999999&page=1&offset=10000&sort=asc&apikey=${EtherScanApiKey}`,
      );

      if (response.data.status === "1" && Array.isArray(response.data.result)) {
        setAccountTxCount(response.data.result.length.toString());
      } else {
        setAccountTxCount("0");
      }
    } catch (error) {
      console.error("Error fetching account transactions:", error);
      setAccountTxCount("0");
    }
  }, [account, EtherScanApiKey]);

  useEffect(() => {
    getEtherPrice();
    checkIfAccountExist();

    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        } else {
          setAccount("");
        }
      });
    }
  }, []);

  useEffect(() => {
    fetchAccountBalance();
  }, [fetchAccountBalance]);

  useEffect(() => {
    fetchAccountTransactions();
  }, [fetchAccountTransactions]);

  return (
    <>
      <nav className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 backdrop-blur-sm border-b border-purple-500/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <Image src={logo} alt="Logo" width={40} height={40} />
              <span className="text-white font-bold text-xl">Etherscan</span>
            </div>

            {/* Nav Links */}
            <div className="hidden md:flex items-center space-x-6">
              <Link
                href="/"
                className="text-gray-200 hover:text-white transition"
              >
                Home
              </Link>
              <Link
                href="/block"
                className="text-gray-200 hover:text-white transition"
              >
                Blocks
              </Link>
              <Link
                href="/transection"
                className="text-gray-200 hover:text-white transition"
              >
                Transactions
              </Link>
              <Link
                href="/account"
                className="text-gray-200 hover:text-white transition"
              >
                Account
              </Link>
            </div>

            {/* Price & Wallet */}
            <div className="flex items-center space-x-4">
              {/* Ether Price */}
              {price.ethusd && (
                <div className="hidden lg:flex items-center space-x-2 bg-purple-800/40 px-3 py-2 rounded-lg">
                  <Image src={etherPng} alt="ETH" width={20} height={20} />
                  <span className="text-white text-sm font-semibold">
                    ${parseFloat(price.ethusd).toFixed(2)}
                  </span>
                </div>
              )}

              {/* Connect Wallet Button */}
              {account ? (
                <button
                  onClick={() => {
                    setOpenModel(true);
                    fetchAccountBalance();
                    fetchAccountTransactions();
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition"
                >
                  {account.slice(0, 6)}...{account.slice(-4)}
                </button>
              ) : (
                <button
                  onClick={connectWallet}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition"
                >
                  Connect Wallet
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Price Info Section */}
      {price.ethusd && etherSupply && (
        <div className="border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Ether Price Card */}
              <div className="bg-gradient-to-br from-purple-950/70 via-gray-900/80 to-black/90 rounded-xl p-6 border border-purple-800/30 shadow-xl">
                <div className="flex items-center space-x-3 mb-4">
                  <Image src={etherPng} alt="ETH" width={32} height={32} />
                  <h3 className="text-white font-bold text-lg">Ether Price</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">USD:</span>
                    <span className="text-white font-semibold text-xl">
                      ${parseFloat(price.ethusd).toFixed(2)}
                    </span>
                  </div>
                  <div className="border-t border-gray-700/50"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">BTC:</span>
                    <span className="text-white font-semibold text-xl">
                      {parseFloat(price.ethbtc).toFixed(6)} BTC
                    </span>
                  </div>
                  {updatedPriceDate && (
                    <div className="mt-4 pt-3 border-t border-gray-700/50">
                      <p className="text-gray-400 text-sm font-medium">
                        {updatedPriceDate}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Total Supply Card */}
              <div className="bg-gradient-to-br from-pink-950/70 via-gray-900/80 to-black/90 rounded-xl p-6 border border-pink-800/30 shadow-xl">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">Σ</span>
                  </div>
                  <h3 className="text-white font-bold text-lg">Total Supply</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Supply:</span>
                    <span className="text-white font-semibold text-lg">
                      {(parseFloat(etherSupply) / 1e18).toFixed(2)} ETH
                    </span>
                  </div>
                  <div className="border-t border-gray-700/50"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Value (USD):</span>
                    <span className="text-white font-semibold text-xl">
                      $
                      {(
                        (parseFloat(etherSupply) / 1e18) *
                        parseFloat(price.ethusd)
                      ).toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </span>
                  </div>
                  <div className="border-t border-gray-700/50"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Value (BTC):</span>
                    <span className="text-white font-semibold text-xl">
                      {(
                        (parseFloat(etherSupply) / 1e18) *
                        parseFloat(price.ethbtc)
                      ).toLocaleString(undefined, {
                        maximumFractionDigits: 2,
                      })}{" "}
                      BTC
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Modal */}
      {openModel && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={() => setOpenModel(false)}
        >
          <div
            className="bg-gradient-to-br from-purple-900 to-pink-900 rounded-2xl p-8 max-w-md w-full mx-4 border border-purple-500/50 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setOpenModel(false)}
                className="text-gray-300 hover:text-white text-2xl font-bold transition"
              >
                ×
              </button>
            </div>

            {/* User Avatar */}
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                <svg
                  className="w-12 h-12 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>

            {/* Account Address */}
            <div className="text-center mb-6">
              <p className="text-gray-300 text-sm mb-2">Account Address</p>
              <p className="text-white font-mono text-lg break-all">
                {account}
              </p>
            </div>

            {/* Account Info */}
            <div className="space-y-4 bg-black/30 rounded-xl p-6">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Balance:</span>
                <span className="text-white font-semibold">
                  {accountBalance} ETH
                </span>
              </div>
              <div className="border-t border-purple-500/30"></div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Total Transactions:</span>
                <span className="text-white font-semibold">
                  {accountTxCount}
                </span>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={() => setOpenModel(false)}
              className="w-full mt-6 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-medium transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
