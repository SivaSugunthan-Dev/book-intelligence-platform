import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

BASE_URL = "https://books.toscrape.com"


def _make_driver():
    options = Options()
    options.add_argument("--headless")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--window-size=1920,1080")
    return webdriver.Chrome(options=options)


def _parse_rating(word: str) -> float:
    mapping = {"One": 1, "Two": 2, "Three": 3, "Four": 4, "Five": 5}
    return float(mapping.get(word, 0))


def scrape_books(pages: int = 2) -> list:
    driver = _make_driver()
    books = []

    try:
        for page in range(1, pages + 1):
            url = f"{BASE_URL}/catalogue/page-{page}.html"
            driver.get(url)
            wait = WebDriverWait(driver, 10)
            wait.until(EC.presence_of_all_elements_located(
                (By.CSS_SELECTOR, "article.product_pod")
            ))

            articles = driver.find_elements(By.CSS_SELECTOR, "article.product_pod")

            for article in articles:
                try:
                    link_el = article.find_element(By.CSS_SELECTOR, "h3 > a")
                    title = link_el.get_attribute("title")
                    relative_url = link_el.get_attribute("href")
                    book_url = (
                        relative_url
                        if relative_url.startswith("http")
                        else f"{BASE_URL}/{relative_url}"
                    )

                    rating_el = article.find_element(By.CSS_SELECTOR, "p.star-rating")
                    rating_word = rating_el.get_attribute("class").replace(
                        "star-rating", ""
                    ).strip()
                    rating = _parse_rating(rating_word)

                    img_el = article.find_element(By.CSS_SELECTOR, "img.thumbnail")
                    img_src = img_el.get_attribute("src")
                    cover_image = (
                        img_src
                        if img_src.startswith("http")
                        else f"{BASE_URL}/{img_src.lstrip('../')}"
                    )

                    books.append({
                        "title": title,
                        "author": "Unknown",
                        "rating": rating,
                        "reviews_count": None,
                        "description": "",
                        "book_url": book_url,
                        "cover_image": cover_image,
                    })
                except Exception:
                    continue

            time.sleep(1)

        # Get descriptions from detail pages (first 10 only)
        for book in books[:10]:
            try:
                driver.get(book["book_url"])
                wait = WebDriverWait(driver, 8)
                wait.until(EC.presence_of_element_located(
                    (By.CSS_SELECTOR, "article.product_page")
                ))
                try:
                    desc_el = driver.find_element(
                        By.CSS_SELECTOR, "article.product_page > p"
                    )
                    book["description"] = desc_el.text
                except Exception:
                    book["description"] = ""
                time.sleep(0.5)
            except Exception:
                continue

    finally:
        driver.quit()

    return books