"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Filter, X } from "lucide-react"
import type { Author, Book } from "../lib/types"
import AdvancedFilters, { type AdvancedFilterState } from "./AdvancedFilters"

interface BookFiltersProps {
  authors: Author[]
  books: Book[]
  selectedAuthors: string[]
  sortBy: string
  advancedFilters: AdvancedFilterState
  onAuthorsChange: (authors: string[]) => void
  onSortChange: (sort: string) => void
  onAdvancedFiltersChange: (filters: AdvancedFilterState) => void
}

export default function BookFilters({
  authors,
  books,
  selectedAuthors,
  sortBy,
  advancedFilters,
  onAuthorsChange,
  onSortChange,
  onAdvancedFiltersChange,
}: BookFiltersProps) {
  const bookCountByAuthor = authors.reduce(
    (acc, author) => {
      acc[author.id] = books.filter((book) => book.authorId === author.id).length
      return acc
    },
    {} as Record<string, number>,
  )

  const toggleAuthor = (authorId: string) => {
    if (selectedAuthors.includes(authorId)) {
      onAuthorsChange(selectedAuthors.filter((id) => id !== authorId))
    } else {
      onAuthorsChange([...selectedAuthors, authorId])
    }
  }

  const clearAllFilters = () => {
    onAuthorsChange([])
  }

  return (
    <div className="text-sm font-medium text-red-700">
      <div className="flex items-center gap-3 mb-4">
        <Filter className="w-6 h-6 text-orange-600" />
        <h3 className="text-lg font-semibold text-orange-700">Filters &amp; Sorting</h3>
      </div>

      {/* Sort By */}
      <div className="space-y-3">
        <h4 className="text-base font-semibold text-red-700">Sort By</h4>
        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger className="border-orange-200 focus:border-orange-400">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
            <SelectItem value="title-asc">Title A-Z</SelectItem>
            <SelectItem value="title-desc">Title Z-A</SelectItem>
            <SelectItem value="author">Author (Last Name)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Author Filter */}
      {authors.length > 1 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-base font-semibold text-gray-800">Filter by Author</h4>
            {selectedAuthors.length > 0 && (
              <Button
                size="sm"
                variant="ghost"
                onClick={clearAllFilters}
                className="text-orange-600 hover:text-orange-800 h-auto p-1"
              >
                <X className="w-4 h-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {authors.map((author) => {
              const isSelected = selectedAuthors.includes(author.id)
              const bookCount = bookCountByAuthor[author.id] || 0
              return (
                <Badge
                  key={author.id}
                  variant={isSelected ? "default" : "outline"}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-orange-500 hover:bg-orange-600 text-white"
                      : "border-orange-300 text-orange-700 hover:bg-orange-50"
                  }`}
                  onClick={() => toggleAuthor(author.id)}
                >
                  {author.name} ({bookCount})
                </Badge>
              )
            })}
          </div>
          {selectedAuthors.length > 0 && (
            <p className="text-sm text-orange-600">
              Showing books by {selectedAuthors.length} of {authors.length} authors
            </p>
          )}
        </div>
      )}

      {/* Advanced Filters */}
      <AdvancedFilters filters={advancedFilters} onFiltersChange={onAdvancedFiltersChange} />
    </div>
  )
}
