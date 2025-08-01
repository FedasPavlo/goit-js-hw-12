import { getImagesByQuery } from './js/pixabay-api';
import {
  createGallery,
  clearGallery,
  showLoader,
  hideLoader,
  showLoadMoreButton,
  hideLoadMoreButton,
} from './js/render-functions';

/*бібліотека izitoast*/

import iziToast from 'izitoast';
import 'izitoast/dist/css/iziToast.min.css';

const form = document.querySelector('.form');
const loadMoreBtn = document.querySelector(".load-more");

let currentQuery = "";
let currentPage = 1;
let totalHits = 0;
let loadedImages = 0;
const perPage = 15;

form.addEventListener("submit", onSearch);
loadMoreBtn.addEventListener("click", onLoadMore);

async function onSearch(e) {
  e.preventDefault();
  currentQuery = e.target.elements["search-text"].value.trim();

  if (!currentQuery) {
    iziToast.warning({ message: "Please enter a search query!" });
    return;
  }

  currentPage = 1;
  loadedImages = 0;
  clearGallery();
  hideLoadMoreButton();
  showLoader();

  try {
    const data = await getImagesByQuery(currentQuery, currentPage);
    totalHits = data.totalHits;
    loadedImages = data.hits.length;

    if (!data.hits.length) {
      iziToast.error({
        message:
          "Sorry, there are no images matching your search query. Please try again!",
      });
      return;
    }

    createGallery(data.hits);

    if (loadedImages < totalHits) {
      showLoadMoreButton();
    } else {
      hideLoadMoreButton();
    }
  } catch {
    iziToast.error({ message: "Something went wrong!" });
  } finally {
    hideLoader();
  }
}

async function onLoadMore() {
  currentPage += 1;
  showLoader();
  hideLoadMoreButton();

  try {
    const data = await getImagesByQuery(currentQuery, currentPage);

    createGallery(data.hits);
    loadedImages += data.hits.length;

    smoothScroll();

    if (loadedImages >= totalHits) {
      iziToast.info({
        message: "We're sorry, but you've reached the end of search results.",
      });
      hideLoadMoreButton();
    } else {
      showLoadMoreButton();
    }
  } catch {
    iziToast.error({ message: "Error loading more images." });
  } finally {
    hideLoader();
  }
}

function smoothScroll() {
  const firstCard = document.querySelector(".gallery-item");
  if (!firstCard) return;
  const { height } = firstCard.getBoundingClientRect();

  window.scrollBy({
    top: height * 3,
    behavior: "smooth",
  });
}
/*comit*/