"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookCheck, BookmarkPlus, BookX, Globe, FileText, Calendar, Headphones, ShoppingCart, Send } from "lucide-react"
import type { Book, Author, ReadingPlatform, Friend, BookGroup, SentRecommendation } from "../lib/types"
import RecommendBookModal from "./RecommendBookModal"
import ShareBookModal from "./ShareBookModal"

interface BookGridProps {
  books: Book[]
  authors: Author[]
  readBooks: Set<string>
  wantToReadBooks: Set<string>
  dontWantBooks: Set<string>
  platforms: ReadingPlatform[]
  userReadingMethods: string[]
  friends: Friend[]
  groups: BookGroup[]
  onToggleRead: (bookId: string) => void
  onToggleWantToRead: (bookId: string, title: string, author: string) => void
  onToggleDontWant: (bookId: string, title: string, author: string) => void
  onRecommendationSent: (recommendation: SentRecommendation) => void
  sharedBooks?: Set<string>
  onBookShared?: (bookId: string, friendName: string, bookTitle: string) => void
}

export default function BookGrid({
  books,
  authors,
  readBooks,
  wantToReadBooks,
  dontWantBooks,
  platforms,
  userReadingMethods,
  friends,
  groups,
  onToggleRead,
  onToggleWantToRead,
  onToggleDontWant,
  onRecommendationSent,
  sharedBooks = new Set(),
  onBookShared = () => {},
}: BookGridProps) {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [showShareModal, setShowShareModal] = useState(false)
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set())
  const [recommendedBooks, setRecommendedBooks] = useState<Set<string>>(new Set())

  const getAuthorName = (authorId: string) => {
    const author = authors.find((a) => a.id === authorId)
    return author ? author.name : "Unknown Author"
  }

  const getReadingStatus = (bookId: string) => {
    if (readBooks.has(bookId)) return "read"
    if (wantToReadBooks.has(bookId)) return "want-to-read"
    if (dontWantBooks.has(bookId)) return "dont-want"
    return "unread"
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "read":
        return "bg-green-100 text-green-800 border-green-200"
      case "want-to-read":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "dont-want":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "read":
        return "Read"
      case "want-to-read":
        return "Want to Read"
      case "dont-want":
        return "Don't Want"
      default:
        return "Unread"
    }
  }

  const openPlatformLink = (book: Book, platform: ReadingPlatform) => {
    const url = platform.url.replace("{title}", encodeURIComponent(book.title))
    window.open(url, "_blank")
  }

  const handleShare = (book: Book) => {
    setSelectedBook(book)
    setShowShareModal(true)
  }

  const toggleDescription = (bookId: string) => {
    const newExpanded = new Set(expandedDescriptions)
    if (newExpanded.has(bookId)) {
      newExpanded.delete(bookId)
    } else {
      newExpanded.add(bookId)
    }
    setExpandedDescriptions(newExpanded)
  }

  const isUpcomingRelease = (publishedDate: string) => {
    if (!publishedDate) return false
    const bookDate = new Date(publishedDate)
    const now = new Date()
    const threeMonthsFromNow = new Date()
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3)
    return bookDate >= now && bookDate <= threeMonthsFromNow
  }

  const deduplicateBooks = (books: Book[]) => {
    const seen = new Map()
    return books.filter((book) => {
      const key = `${book.title.toLowerCase()}-${getAuthorName(book.authorId).toLowerCase()}`
      if (seen.has(key)) {
        return false
      }
      seen.set(key, true)
      return true
    })
  }

  const getEnabledPlatforms = () => {
    if (userReadingMethods.includes("All Formats")) {
      return platforms.filter((p) => p.enabled)
    }

    const enabledPlatforms = []

    // Map reading methods to platforms
    if (userReadingMethods.includes("E-books")) {
      const kindlePlatform = platforms.find((p) => p.name === "Kindle" && p.enabled)
      if (kindlePlatform) enabledPlatforms.push(kindlePlatform)
    }

    if (userReadingMethods.includes("Audiobooks")) {
      const audiblePlatform = platforms.find((p) => p.name === "Audible" && p.enabled)
      if (audiblePlatform) enabledPlatforms.push(audiblePlatform)
    }

    if (userReadingMethods.includes("Print Books")) {
      const booksPlatform = platforms.find((p) => p.name === "Books" && p.enabled)
      if (booksPlatform) enabledPlatforms.push(booksPlatform)

      const libraryPlatform = platforms.find((p) => p.name === "Library" && p.enabled)
      if (libraryPlatform) enabledPlatforms.push(libraryPlatform)
    }

    return enabledPlatforms
  }

  if (books.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold text-orange-800 mb-2">No books found</h3>
        <p className="text-orange-600">Try adjusting your filters or adding some authors.</p>
      </div>
    )
  }

  const uniqueBooks = deduplicateBooks(books)

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {uniqueBooks.map((book) => {
          const authorName = getAuthorName(book.authorId)
          const status = getReadingStatus(book.id)
          const enabledPlatforms = getEnabledPlatforms()
          const isExpanded = expandedDescriptions.has(book.id)
          const isUpcoming = isUpcomingRelease(book.publishedDate || "")

          return (
            <Card
              key={book.id}
              className={`bg-white shadow-modern hover:shadow-modern-lg transition-shadow ${
                isUpcoming ? "border-2 border-green-400 shadow-green-100" : "border-orange-200"
              }`}
            >
              <CardContent className="p-6">
                <div className="space-y-4">
                  {isUpcoming && (
                    <div className="flex justify-center">
                      <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-green-500 shadow-sm">
                        <div className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse"></div>
                        Coming Soon
                      </Badge>
                    </div>
                  )}

                  {/* Book Cover */}
                  {book.thumbnail && (
                    <div className="flex justify-center">
                      <img
                        src={book.thumbnail || "/placeholder.svg"}
                        alt={book.title}
                        className="w-28 h-42 object-cover rounded-lg shadow-sm"
                      />
                    </div>
                  )}

                  {/* Book Info */}
                  <div className="space-y-3">
                    <h3 className="font-bold text-orange-900 text-lg leading-tight min-h-[3rem] flex items-center">
                      {book.title}
                    </h3>
                    <p className="text-orange-700 font-medium text-base">{authorName}</p>

                    <div className="flex flex-wrap gap-2 text-sm">
                      {book.publishedDate && (
                        <div className="flex items-center gap-1 text-orange-600">
                          <Calendar className="w-3 h-3 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                          <span>{book.publishedDate}</span>
                        </div>
                      )}
                      {book.pageCount && book.pageCount > 0 && (
                        <div className="flex items-center gap-1 text-orange-600">
                          <FileText className="w-3 h-3 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                          <span>{book.pageCount} pages</span>
                        </div>
                      )}
                      {book.language && book.language !== "en" && (
                        <div className="flex items-center gap-1 text-orange-600">
                          <Globe className="w-3 h-3 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                          <span>{book.language.toUpperCase()}</span>
                        </div>
                      )}
                    </div>

                    {book.seriesInfo && (
                      <Badge variant="outline" className="border-purple-200 text-purple-700 bg-purple-50">
                        {book.seriesInfo.name} #{book.seriesInfo.number}
                      </Badge>
                    )}
                  </div>

                  {/* Status Badge */}
                  <div className="flex justify-center">
                    <Badge className={`${getStatusColor(status)} border`}>{getStatusText(status)}</Badge>
                  </div>

                  {/* Description */}
                  {book.description && (
                    <div className="space-y-2">
                      <p className={`text-sm text-gray-600 leading-relaxed ${isExpanded ? "" : "line-clamp-4"}`}>
                        {book.description}
                      </p>
                      {book.description.length > 200 && (
                        <button
                          onClick={() => toggleDescription(book.id)}
                          className="text-xs text-orange-600 hover:text-orange-700 font-medium"
                        >
                          {isExpanded ? "Show less" : "Read more"}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <div className="flex gap-1 justify-center">
                      <Button
                        variant={status === "read" ? "default" : "outline"}
                        size="sm"
                        onClick={() => onToggleRead(book.id)}
                        className={`h-7 px-2 text-xs ${
                          status === "read"
                            ? "bg-green-500 hover:bg-green-600 text-white border-green-500"
                            : "border-green-200 text-green-700 hover:bg-green-50 bg-transparent"
                        }`}
                      >
                        <BookCheck className="w-3 h-3 mr-0.5 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                        Read
                      </Button>
                      <Button
                        variant={status === "want-to-read" ? "default" : "outline"}
                        size="sm"
                        onClick={() => onToggleWantToRead(book.id, book.title, authorName)}
                        className={`h-7 px-2 text-xs ${
                          status === "want-to-read"
                            ? "bg-blue-500 hover:bg-blue-600 text-white border-blue-500"
                            : "border-blue-200 text-blue-700 hover:bg-blue-50 bg-transparent"
                        }`}
                      >
                        <BookmarkPlus className="w-3 h-3 mr-0.5 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                        Want
                      </Button>
                      <Button
                        variant={status === "dont-want" ? "default" : "outline"}
                        size="sm"
                        onClick={() => onToggleDontWant(book.id, book.title, authorName)}
                        className={`h-7 px-2 text-xs ${
                          status === "dont-want"
                            ? "bg-red-500 hover:bg-red-600 text-white border-red-500"
                            : "border-red-200 text-red-700 hover:bg-red-50 bg-transparent"
                        }`}
                      >
                        <BookX className="w-3 h-3 mr-0.5 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                        Pass
                      </Button>
                    </div>

                    {/* Platform Links */}
                    {enabledPlatforms.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-medium text-orange-700 uppercase tracking-wide">Find on:</div>
                        <div className="grid grid-cols-2 gap-2">
                          {enabledPlatforms.slice(0, 4).map((platform) => (
                            <Button
                              key={platform.name}
                              variant="outline"
                              size="sm"
                              onClick={() => openPlatformLink(book, platform)}
                              className="border-orange-200 text-orange-700 hover:bg-orange-50 bg-transparent text-xs"
                            >
                              {platform.name === "Kindle" && (
                                <BookCheck className="w-4 h-4 mr-2 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                              )}
                              {platform.name === "Audible" && (
                                <Headphones className="w-4 h-4 mr-2 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                              )}
                              {(platform.name === "Physical Books" || platform.name === "Books") && (
                                <ShoppingCart className="w-4 h-4 mr-2 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                              )}
                              {!["Kindle", "Audible", "Physical Books", "Books"].includes(platform.name) && (
                                <Globe className="w-4 h-4 mr-2 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                              )}
                              {platform.name === "Books" ? "Print" : platform.name}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Social Actions */}
                    <div className="flex gap-2 pt-2 border-t border-orange-100 justify-center">
                      <RecommendBookModal
                        book={book}
                        authors={authors}
                        friends={friends}
                        onRecommendationSent={(recommendation) => {
                          setRecommendedBooks((prev) => new Set([...prev, recommendation.bookId]))
                          onRecommendationSent(recommendation)
                        }}
                        trigger={
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 px-2 text-xs border-orange-200 text-orange-700 hover:bg-orange-50 bg-transparent"
                          >
                            <Send className="w-3 h-3 mr-1 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                            {recommendedBooks.has(book.id) ? "Recommended" : "Recommend"}
                          </Button>
                        }
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleShare(book)}
                        className="h-6 px-2 text-xs border-orange-200 text-orange-700 hover:bg-orange-50 bg-transparent"
                      >
                        <Send className="w-3 h-3 mr-1 drop-shadow-[0_0_1px_rgba(0,0,0,0.8)]" />
                        {sharedBooks.has(book.id) ? "Shared" : "Share"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Share Modal */}
      {selectedBook && (
        <ShareBookModal
          book={selectedBook}
          author={getAuthorName(selectedBook.authorId)}
          isOpen={showShareModal}
          onClose={() => {
            setShowShareModal(false)
            setSelectedBook(null)
          }}
          onBookShared={onBookShared}
        />
      )}
    </>
  )
}
