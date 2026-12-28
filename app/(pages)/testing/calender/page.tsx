"use client";
import { InlineWidget } from "react-calendly";
export default function Page() {
  return (
    <>
      <h1>Hello World</h1>
      <div className="App">
        <InlineWidget url="https://calendly.com/adithya2810" />
      </div>
    </>
  );
}
