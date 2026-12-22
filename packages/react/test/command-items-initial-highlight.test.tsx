// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Command, CommandInput, CommandList } from "../src/command"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []
Element.prototype.scrollIntoView ??= () => {}
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

let root: Root | undefined

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const commands = [
  { value: "new", label: "New file" },
  { value: "open", label: "Open…" },
]

function StyledList(props: React.ComponentProps<typeof CommandList>) {
  return <CommandList {...props} />
}

const highlighted = () =>
  [...document.querySelectorAll("[data-highlighted]")].map(
    (el) => el.textContent
  )

async function pressArrowDown() {
  const input = document.querySelector("input")!
  input.focus()
  await React.act(async () => {
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        cancelable: true,
      })
    )
  })
}

test("commands from items highlight their first command before a keystroke, with the list placed directly", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <Command aria-label="Commands" items={commands}>
        <CommandInput aria-label="Search commands" />
        <CommandList />
      </Command>
    )
  )
  expect(highlighted()).toEqual(["New file"])
  await pressArrowDown()
  expect(highlighted()).toEqual(["Open…"])
})

test("commands from items highlight their first command before a keystroke, with the list inside a component of your own", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () =>
    root!.render(
      <Command aria-label="Commands" items={commands}>
        <CommandInput aria-label="Search commands" />
        <StyledList />
      </Command>
    )
  )
  expect(highlighted()).toEqual(["New file"])
  await pressArrowDown()
  expect(highlighted()).toEqual(["Open…"])
})
