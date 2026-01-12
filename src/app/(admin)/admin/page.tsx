import type { Metadata } from "next";
import React from "react";
import AdminHomePage from "./AdminHomePage";


export const metadata: Metadata = {
  title: "I WANT IT YOU GOT IT",
  description: "I WANT IT YOU GOT IT",
};

export default function page() {
  return (
    <>
<AdminHomePage/>
    </>
  );
}
