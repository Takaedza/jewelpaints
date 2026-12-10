import logoUrl from "../images/Jewellogo.svg";
import { loadHeaderFooter } from "./utils.mjs";

loadHeaderFooter();

const header = document.querySelector("header");
if (!header) {
  throw new Error("The page header could not be found.");
}

const logoImg = document.createElement("img");
logoImg.src = logoUrl;
logoImg.alt = "Jewel Paints Logo";
logoImg.classList.add("logo-img");

header.prepend(logoImg);
