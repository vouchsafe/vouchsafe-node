export interface SearchPostcodeRequest {
  /**
   * UK postcode to search for.
   * Example: `SW1A 2AA`
   * Can be with or without space. Case insensitive.
   */
  postcode: string;
}
