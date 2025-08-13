"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, Trash2, Search, Upload } from "lucide-react"
import type { Author, Book } from "../lib/types"
import AuthorImport from "./AuthorImport"

interface AuthorManagerProps {
  authors: Author[]
  setAuthors: (authors: Author[]) => void
  manualBooks: Book[]
  setManualBooks: (books: Book[]) => void
  onBooksFound: (books: Book[], title: string) => void
}

export default function AuthorManager({
  authors,
  setAuthors,
  manualBooks,
  setManualBooks,
  onBooksFound,
}: AuthorManagerProps) {
  const [newAuthor, setNewAuthor] = useState("")
  const [searchTitle, setSearchTitle] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [showImport, setShowImport] = useState(false)

  const addAuthor = async () => {
    if (newAuthor.trim() && !authors.some((author) => author.name.toLowerCase() === newAuthor.toLowerCase())) {
      const capitalizedName = newAuthor
        .trim()
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(" ")

      const author: Author = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: capitalizedName,
      }
      const updatedAuthors = [...authors, author].sort((a, b) =>
        a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
      )
      setAuthors(updatedAuthors)
      setNewAuthor("")

      try {
        const response = await fetch(
          `https://www.googleapis.com/books/v1/volumes?q=inauthor:"${encodeURIComponent(capitalizedName)}"&maxResults=40&orderBy=newest`,
        )
        const data = await response.json()

        if (data.items) {
          console.log(`=== FETCHING BOOKS FOR ${capitalizedName.toUpperCase()} ===`)
          console.log(`Raw API results: ${data.items.length} books`)

          const allBooks: Book[] = data.items.map((item: any) => {
            let publishedDate = item.volumeInfo.publishedDate
            if (publishedDate) {
              if (publishedDate.length === 4) {
                publishedDate = `${publishedDate}-01-01`
              } else if (publishedDate.length === 7) {
                publishedDate = `${publishedDate}-01`
              }
            }

            return {
              id: item.id,
              title: item.volumeInfo.title || "Unknown Title",
              authors: item.volumeInfo.authors || [capitalizedName],
              publishedDate: publishedDate,
              description: item.volumeInfo.description,
              pageCount: item.volumeInfo.pageCount,
              categories: item.volumeInfo.categories,
              thumbnail: item.volumeInfo.imageLinks?.thumbnail?.replace("http://", "https://"),
              language: item.volumeInfo.language || "en",
              authorId: author.id,
              subtitle: item.volumeInfo.subtitle,
              publisher: item.volumeInfo.publisher,
            }
          })

          const deduplicatedBooks = deduplicateBooks(allBooks)

          console.log(
            `Found ${allBooks.length} total books, ${deduplicatedBooks.length} unique books for ${capitalizedName}`,
          )
          onBooksFound(deduplicatedBooks, `Books by ${capitalizedName}`)
        }
      } catch (error) {
        console.error("Error fetching books for author:", error)
      }
    }
  }

  const removeAuthor = (id: string) => {
    setAuthors(authors.filter((author) => author.id !== id))
    setManualBooks(manualBooks.filter((book) => book.authorId !== id))
  }

  const searchBooks = async () => {
    if (!searchTitle.trim()) return

    setIsSearching(true)
    try {
      const response = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(searchTitle.trim())}&maxResults=10`,
      )
      const data = await response.json()

      if (data.items) {
        const books: Book[] = data.items.map((item: any) => ({
          id: item.id,
          title: item.volumeInfo.title || "Unknown Title",
          authors: item.volumeInfo.authors || ["Unknown Author"],
          publishedDate: item.volumeInfo.publishedDate,
          description: item.volumeInfo.description,
          pageCount: item.volumeInfo.pageCount,
          categories: item.volumeInfo.categories,
          thumbnail: item.volumeInfo.imageLinks?.thumbnail?.replace("http://", "https://"),
          language: item.volumeInfo.language || "en",
          authorId: "",
        }))

        onBooksFound(books, searchTitle.trim())
        setSearchTitle("")
      }
    } catch (error) {
      console.error("Error searching books:", error)
    } finally {
      setIsSearching(false)
    }
  }

  const deduplicateBooks = (books: Book[]): Book[] => {
    const uniqueBooks = new Map<string, Book>()

    books.forEach((book) => {
      console.log(`\n📖 Processing: "${book.title}"`)

      if (isFreePreview(book)) {
        console.log(`❌ Skipping Free Preview: "${book.title}"`)
        return
      }

      // Skip tie-in editions and re-issues
      if (isTieInOrReissue(book)) {
        console.log(`❌ Skipping tie-in/re-issue: "${book.title}"`)
        return
      }

      // Normalize title for comparison (remove common edition indicators)
      const normalizedTitle = normalizeTitle(book.title)
      console.log(`🔄 Normalized title: "${normalizedTitle}"`)

      // Check if we already have this book
      const existingBook = uniqueBooks.get(normalizedTitle)

      if (!existingBook) {
        // First occurrence of this title
        console.log(`✅ Adding new book: "${book.title}"`)
        uniqueBooks.set(normalizedTitle, book)
      } else {
        // We have a duplicate - keep the better edition
        const betterBook = chooseBetterEdition(existingBook, book)
        console.log(`🔄 Duplicate found. Keeping: "${betterBook.title}"`)
        uniqueBooks.set(normalizedTitle, betterBook)
      }
    })

    const result = Array.from(uniqueBooks.values())
    console.log(`\n📊 Final result: ${result.length} unique books after deduplication`)
    return result
  }

  const isFreePreview = (book: Book): boolean => {
    const title = book.title.toLowerCase()
    const description = (book.description || "").toLowerCase()

    const freePreviewIndicators = [
      "free preview",
      "preview edition",
      "sample",
      "excerpt",
      "free sample",
      "preview only",
      "limited preview",
      "partial preview",
      "sneak peek",
      "first chapter",
      "teaser",
    ]

    return freePreviewIndicators.some((indicator) => title.includes(indicator) || description.includes(indicator))
  }

  const isTieInOrReissue = (book: Book): boolean => {
    const title = book.title.toLowerCase()
    const description = (book.description || "").toLowerCase()

    const tieInIndicators = [
      "netflix tie-in",
      "movie tie-in",
      "film tie-in",
      "tv tie-in",
      "television tie-in",
      "now a netflix",
      "now a major motion picture",
      "now a film",
      "now a movie",
      "media tie-in",
      "movie edition",
      "film edition",
      "tv edition",
      "netflix edition",
      "hbo edition",
      "disney edition",
      "amazon edition",
      "apple tv edition",
      "bbc tie-in",
      "adaptation tie-in",
      "series tie-in",
      "show tie-in",
    ]

    // Check for re-issue indicators
    const reissueIndicators = [
      "reissue",
      "reprint",
      "new edition",
      "revised edition",
      "updated edition",
      "anniversary edition",
      "special edition",
      "deluxe edition",
      "collector's edition",
      "mass market",
      "trade",
    ]

    const allIndicators = [...tieInIndicators, ...reissueIndicators]

    // Check title for indicators
    const hasTitleIndicator = allIndicators.some((indicator) => title.includes(indicator))

    // Check description for tie-in language
    const hasDescriptionIndicator = tieInIndicators.some((indicator) => description.includes(indicator))

    return hasTitleIndicator || hasDescriptionIndicator
  }

  // Function to normalize book titles for comparison
  const normalizeTitle = (title: string): string => {
    return title
      .toLowerCase()
      .replace(/\s*$$.*?$$\s*/g, "") // Remove parenthetical content
      .replace(/\s*\[.*?\]\s*/g, "") // Remove bracketed content
      .replace(/:\s*.*$/, "") // Remove subtitle after colon
      .replace(
        /\s*(paperback|hardcover|kindle|ebook|audiobook|audio|cd|dvd|reprint|revised|edition|ed\.|2nd|3rd|4th|5th|anniversary|special|deluxe|collector's|mass market|trade|netflix|movie|film|tv|tie-in|media|adaptation|series|show)\s*/gi,
        "",
      )
      .replace(/\s+/g, " ")
      .trim()
  }

  // Function to choose the better edition between duplicates
  const chooseBetterEdition = (book1: Book, book2: Book): Book => {
    // Always prefer non-tie-in editions
    const book1IsTieIn = isTieInOrReissue(book1)
    const book2IsTieIn = isTieInOrReissue(book2)

    if (!book1IsTieIn && book2IsTieIn) return book1
    if (!book2IsTieIn && book1IsTieIn) return book2

    // Prefer books with earlier publication dates (original editions)
    if (book1.publishedDate && book2.publishedDate) {
      const date1 = new Date(book1.publishedDate)
      const date2 = new Date(book2.publishedDate)
      if (date1 < date2) return book1
      if (date2 < date1) return book2
    }

    // Prefer books with descriptions
    if (book1.description && !book2.description) return book1
    if (book2.description && !book1.description) return book2

    // Prefer books with page counts
    if (book1.pageCount && !book2.pageCount) return book1
    if (book2.pageCount && !book1.pageCount) return book2

    // Prefer books with thumbnails
    if (book1.thumbnail && !book2.thumbnail) return book1
    if (book2.thumbnail && !book1.thumbnail) return book2

    // Default to the first one
    return book1
  }

  return (
    <div className="space-y-6">
      {/* Add Author */}
      <div className="space-y-4">
        <div className="flex gap-3">
          <Input
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            placeholder="Enter author name..."
            onKeyPress={(e) => e.key === "Enter" && addAuthor()}
            className="border-orange-200 focus:border-orange-400"
          />
          <Button onClick={addAuthor} disabled={!newAuthor.trim()} className="bg-orange-500 hover:bg-orange-600">
            <Plus className="w-4 h-4 mr-2" />
            Add
          </Button>
        </div>

        <Button
          onClick={() => setShowImport(true)}
          variant="outline"
          className="w-full border-orange-200 text-orange-700 hover:bg-orange-50"
        >
          <Upload className="w-4 h-4 mr-2" />
          Import Multiple Authors
        </Button>
      </div>

      {/* Search Books */}
      <div className="border-t border-orange-200 pt-6">
        <div className="flex gap-3">
          <Input
            value={searchTitle}
            onChange={(e) => setSearchTitle(e.target.value)}
            placeholder="Search for a book title..."
            onKeyPress={(e) => e.key === "Enter" && searchBooks()}
            className="border-orange-200 focus:border-orange-400"
          />
          <Button
            onClick={searchBooks}
            disabled={!searchTitle.trim() || isSearching}
            className="bg-orange-500 hover:bg-orange-600"
          >
            <Search className="w-4 h-4 mr-2" />
            {isSearching ? "Searching..." : "Search"}
          </Button>
        </div>
      </div>

      {/* Authors List */}
      {authors.length > 0 && (
        <div className="border-t border-orange-200 pt-6">
          <h4 className="font-semibold text-orange-800 mb-4">Your Authors ({authors.length})</h4>
          <div className="space-y-2">
            {authors
              .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
              .map((author) => (
                <div
                  key={author.id}
                  className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200"
                >
                  <span className="font-medium text-orange-900">{author.name}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeAuthor(author.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Import Dialog */}
      <Dialog open={showImport} onOpenChange={setShowImport}>
        <DialogContent className="sm:max-w-md bg-white border-orange-200 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-orange-800 font-display text-xl">Import Authors</DialogTitle>
          </DialogHeader>
          <AuthorImport authors={authors} setAuthors={setAuthors} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
