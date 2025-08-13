import type { Author, Book } from "./types"

interface RecommendationParams {
  authors: Author[]
  books: Book[]
  readBooks: Set<string>
  wantToReadBooks: Set<string>
  dontWantBooks: Set<string>
  userGroups: string[]
}

export async function generateRecommendations({
  authors,
  books,
  readBooks,
  wantToReadBooks,
  dontWantBooks,
}: RecommendationParams): Promise<Book[]> {
  const safeReadBooks = readBooks || new Set<string>()
  const safeWantToReadBooks = wantToReadBooks || new Set<string>()
  const safeDontWantBooks = dontWantBooks || new Set<string>()

  // Filter out books that are already read, wanted, or don't want
  const availableBooks = books.filter(
    (book) => !safeReadBooks.has(book.id) && !safeWantToReadBooks.has(book.id) && !safeDontWantBooks.has(book.id),
  )

  if (availableBooks.length === 0) {
    return []
  }

  // Get read books for analysis
  const readBooksList = books.filter((book) => safeReadBooks.has(book.id))

  // Score books based on various factors
  const scoredBooks = availableBooks.map((book) => {
    let score = 0

    // Base score for having description
    if (book.description) score += 10

    // Score for having cover image
    if (book.thumbnail) score += 5

    // Score for being part of a series
    if (book.seriesInfo) score += 15

    // Score for publication recency (newer books get higher scores)
    if (book.publishedDate) {
      const year = new Date(book.publishedDate).getFullYear()
      const currentYear = new Date().getFullYear()
      const yearDiff = currentYear - year
      if (yearDiff <= 5) score += 20
      else if (yearDiff <= 10) score += 10
      else if (yearDiff <= 20) score += 5
    }

    // Score for page count (prefer books with reasonable length)
    if (book.pageCount) {
      if (book.pageCount >= 200 && book.pageCount <= 500) score += 10
      else if (book.pageCount >= 100 && book.pageCount <= 700) score += 5
    }

    // Score based on categories matching read books
    if (book.categories && readBooksList.length > 0) {
      const readCategories = new Set(
        readBooksList.flatMap((readBook) => readBook.categories || []).map((cat) => cat.toLowerCase()),
      )
      const bookCategories = book.categories.map((cat) => cat.toLowerCase())
      const matchingCategories = bookCategories.filter((cat) => readCategories.has(cat))
      score += matchingCategories.length * 8
    }

    // Bonus for books by authors with multiple read books
    const authorBooks = books.filter((b) => b.authorId === book.authorId)
    const authorReadBooks = authorBooks.filter((b) => safeReadBooks.has(b.id))
    if (authorReadBooks.length > 0) {
      score += authorReadBooks.length * 12
    }

    // Random factor to add variety
    score += Math.random() * 10

    return { book, score }
  })

  // Sort by score and return top recommendations
  const recommendations = scoredBooks
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => item.book)

  return recommendations
}
