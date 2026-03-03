import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"

import { Layout } from "@/layout/Layout"
import { PromptSquarePage } from "@/pages/PromptSquarePage"
import { StaticNavModulePage } from "@/pages/StaticNavModulePage"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/nav" replace />} />

          <Route
            path="/nav"
            element={
              <StaticNavModulePage moduleId="nav" />
            }
          />
          <Route
            path="/image"
            element={
              <StaticNavModulePage moduleId="image" />
            }
          />
          <Route
            path="/video"
            element={
              <StaticNavModulePage moduleId="video" />
            }
          />
          <Route
            path="/file"
            element={
              <StaticNavModulePage moduleId="file" />
            }
          />
          <Route
            path="/prompts"
            element={
              <PromptSquarePage />
            }
          />

          <Route path="*" element={<Navigate to="/nav" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
