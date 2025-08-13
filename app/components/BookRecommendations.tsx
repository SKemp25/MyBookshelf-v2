"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, Calendar } from "lucide-react"
import type { Author, Book } from "../lib/types"
import { generateRecommendations } from "../lib/recommendationUtils"

interface BookRecommendationsProps {
  authors: Author[]
  books: Book[]
  readBooks: Set<string>
  wantToReadBooks: Set<string>
  user: any
  onBookClick?: (book: Book) => void // Added callback for book clicks
}

export default function BookRecommendations({
  authors,
  books,
  readBooks,
  wantToReadBooks,
  user,
  onBookClick,
}: BookRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<Book[]>([])
  const [loading, setLoading] = useState(false)

  const getAuthorName = (authorId: string) => {
    const author = authors.find((author) => author.id === authorId)
    return author ? author.name : "Unknown Author"
  }

  const isUpcomingPublication = (book: Book) => {
    if (!book.publishedDate) return false

    const now = new Date()
    const sixMonthsFromNow = new Date()
    sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6)

    try {
      let bookDate
      const dateStr = book.publishedDate.trim()

      if (dateStr.match(/^\d{4}$/)) {
        bookDate = new Date(`${dateStr}-01-01`)
      } else if (dateStr.match(/^\d{4}-\d{2}$/)) {
        bookDate = new Date(`${dateStr}-01`)
      } else {
        bookDate = new Date(dateStr)
      }

      return bookDate >= now && bookDate <= sixMonthsFromNow
    } catch {
      return false
    }
  }

  const generateNewRecommendations = async () => {
    setLoading(true)
    try {
      const safeReadBooks = readBooks || new Set<string>()
      const safeWantToReadBooks = wantToReadBooks || new Set<string>()
      const safeDontWantBooks = new Set<string>()

      const newRecommendations = await generateRecommendations({
        authors,
        books,
        readBooks: safeReadBooks,
        wantToReadBooks: safeWantToReadBooks,
        dontWantBooks: safeDontWantBooks,
        userGroups: [],
      })

      const sortedRecommendations = newRecommendations.sort((a, b) => {
        const aIsUpcoming = isUpcomingPublication(a)
        const bIsUpcoming = isUpcomingPublication(b)

        // Upcoming publications first
        if (aIsUpcoming && !bIsUpcoming) return -1
        if (!aIsUpcoming && bIsUpcoming) return 1

        // Then sort by publication date (newest first)
        const aDate = new Date(a.publishedDate || "1900-01-01").getTime()
        const bDate = new Date(b.publishedDate || "1900-01-01").getTime()
        return bDate - aDate
      })

      setRecommendations(sortedRecommendations)
    } catch (error) {
      console.error("Error generating recommendations:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBookClick = (book: Book) => {
    if (onBookClick) {
      onBookClick(book)
    }
  }

  useEffect(() => {
    if (books.length > 0) {
      generateNewRecommendations()
    }
  }, [books.length, readBooks.size, wantToReadBooks.size])

  return (
    <div className="space-y-4">
      {loading ? (
        <div className="text-center py-6">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-blue-600 text-sm">Finding books for you...</p>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-blue-600 text-sm mb-1">No recommendations yet</p>
          <p className="text-blue-500 text-xs">Mark books as read or wanted to get suggestions!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recommendations.slice(0, 5).map((book) => {
            const authorName = getAuthorName(book.authorId)
            const isUpcoming = isUpcomingPublication(book)

            return (
              <div
                key={book.id}
                onClick={() => handleBookClick(book)}
                className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  {book.thumbnail && (
                    <img
                      src={book.thumbnail || "/placeholder.svg"}
                      alt={book.title}
                      className="w-10 h-14 object-cover rounded shadow-sm flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-blue-900 text-sm line-clamp-1">{book.title}</h4>
                        <p className="text-blue-700 text-xs mb-1">by {authorName}</p>
                        {book.publishedDate && (
                          <div className="flex items-center gap-1">
                            {isUpcoming && <Calendar className="w-3 h-3 text-green-600" />}
                            <p className={`text-xs ${isUpcoming ? "text-green-600 font-medium" : "text-blue-600"}`}>
                              {isUpcoming ? "Coming " : ""}
                              {book.publishedDate}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        {isUpcoming && (
                          <Badge variant="outline" className="border-green-300 text-green-700 text-xs px-1 py-0">
                            New
                          </Badge>
                        )}
                        {book.seriesInfo && (
                          <Badge variant="outline" className="border-blue-300 text-blue-700 text-xs px-1 py-0">
                            #{book.seriesInfo.number}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {book.description && <p className="text-gray-600 text-xs line-clamp-2">{book.description}</p>}
                  </div>
                </div>
              </div>
            )
          })}

          {recommendations.length > 5 && (
            <div className="text-center pt-2">
              <Button variant="link" className="text-xs text-blue-600 h-auto p-0">
                Show {recommendations.length - 5} more recommendations
              </Button>
            </div>
          )}

          <div className="pt-2 border-t border-blue-200">
            <Button
              size="sm"
              variant="outline"
              onClick={generateNewRecommendations}
              disabled={loading}
              className="w-full h-7 text-xs border-blue-300 text-blue-700 hover:bg-blue-50 bg-transparent"
            >
              <RefreshCw className={`w-3 h-3 mr-1 ${loading ? "animate-spin" : ""}`} />
              {loading ? "..." : "Refresh"}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
