# frozen_string_literal: true
#
# Automatic, per-file cache-busting Liquid filter.
#
# Usage in templates:
#   <link rel="stylesheet" href="{{ '/assets/css/main.css' | relative_url | cache_bust }}">
#   <script src="{{ '/assets/js/main.js' | relative_url | cache_bust }}"></script>
#
# Appends `?v=<token>` where <token> is the first 10 hex chars of the MD5 of the
# referenced file's real content, so the query string changes exactly when the
# file changes and is stable for identical content. Works on both `jekyll serve`
# and the production `bundle exec jekyll build` (this repo builds itself in its
# GitHub Action, so `_plugins/*.rb` are executed).
#
# Only local/relative assets are touched. Absolute (`http://`, `https://`),
# protocol-relative (`//`) and `data:`/`mailto:` URLs are returned unchanged.
#
# Pictures inside page content get the same token without any filter: a hook
# rewrites every local `<img src>` of a rendered page (Markdown images included).
# Without it a replaced picture keeps its URL, and the service worker and the
# browser go on showing the old file.

require 'digest'

module Jekyll
  module CacheBustFilter
    # Match a scheme (http:, https:, mailto:, data: …) or a protocol-relative
    # URL (//cdn.example.com/…) — anything we must not append a token to.
    EXTERNAL_URL = %r{\A(?:[a-z][a-z0-9+.-]*:|//)}i.freeze

    # Append `?v=<content-hash>` to a local asset URL.
    #
    # @param input [String] the (already `relative_url`-processed) asset URL
    # @return [String] the URL with a content-derived cache-busting query string,
    #   or the original input when it is external or the file can't be resolved
    def cache_bust(input)
      url = input.to_s
      return url if url.empty?
      return url if url =~ EXTERNAL_URL

      # Separate the fragment (#…) and any pre-existing query (?…) from the path
      # so we resolve the real file and re-attach the extras afterwards.
      path_part, hash, fragment = url.partition('#')
      path_only, _q, query = path_part.partition('?')

      site = @cache_bust_site || @context.registers[:site]
      token = cache_bust_token(site, path_only)
      return url if token.nil?

      # Append the token, preserving an existing query string and fragment.
      new_query = query.empty? ? "v=#{token}" : "#{query}&v=#{token}"
      "#{path_only}?#{new_query}#{hash}#{fragment}"
    end

    private

    # Resolve the on-disk source file for a site-relative URL and hash it.
    #
    # @param site [Jekyll::Site] the current site
    # @param path_part [String] URL path (baseurl already applied, no query)
    # @return [String, nil] a short hex token, or nil when the file is missing
    def cache_bust_token(site, path_part)
      baseurl = site.config['baseurl'].to_s
      rel = path_part
      # Strip the configured baseurl prefix so we can locate the source file.
      rel = rel[baseurl.length..-1] if !baseurl.empty? && rel.start_with?(baseurl)
      rel = rel.sub(%r{\A/}, '')
      return nil if rel.empty?

      file = File.join(site.source, rel)
      return Digest::MD5.file(file).hexdigest[0, 10] if File.file?(file)

      # SCSS/Sass sources compile to `.css` — the request is `/assets/css/x.css`
      # but the real source is `/assets/css/x.scss`. Hash the source together with
      # every partial in the Sass directory: the entry file only `@use`s them, so a
      # change to a partial alone must still change the token (the service worker
      # serves the cached copy of an unchanged URL first).
      if rel.end_with?('.css')
        %w[.scss .sass].each do |ext|
          src = File.join(site.source, rel.sub(/\.css\z/, ext))
          return sass_token(site, src) if File.file?(src)
        end
      end

      # Last resort: hash the already-generated file from the destination tree.
      dest = File.join(site.dest, rel)
      return Digest::MD5.file(dest).hexdigest[0, 10] if File.file?(dest)

      nil
    end

    # Hash a Sass entry file plus all files of the configured Sass directory.
    #
    # @param site [Jekyll::Site] the current site
    # @param src [String] absolute path of the entry file
    # @return [String] a short hex token
    def sass_token(site, src)
      sass_dir = File.join(site.source, site.config.dig('sass', 'sass_dir') || '_sass')
      files = [src] + Dir.glob(File.join(sass_dir, '**', '*')).select { |f| File.file?(f) }.sort
      digest = Digest::MD5.new
      files.each do |f|
        digest << f.delete_prefix(site.source)
        digest << File.binread(f)
      end
      digest.hexdigest[0, 10]
    end
  end
end

Liquid::Template.register_filter(Jekyll::CacheBustFilter)

module Jekyll
  # Adds the cache-busting token to the pictures of rendered pages.
  class CacheBustImages
    include CacheBustFilter

    IMG_SRC = /(<img\b[^>]*?\bsrc=")([^"]+)(")/i.freeze

    # @param site [Jekyll::Site] the current site
    def initialize(site)
      @cache_bust_site = site
    end

    # @param html [String] the rendered page
    # @return [String] the page with a token on every local picture that has none yet
    def rewrite(html)
      html.gsub(IMG_SRC) do
        lead = Regexp.last_match(1)
        src = Regexp.last_match(2)
        tail = Regexp.last_match(3)
        src = cache_bust(src) unless src =~ /[?&]v=[0-9a-f]{10}\b/
        "#{lead}#{src}#{tail}"
      end
    end
  end
end

Jekyll::Hooks.register %i[pages documents], :post_render do |doc|
  next unless doc.output_ext == '.html' && doc.output

  doc.output = Jekyll::CacheBustImages.new(doc.site).rewrite(doc.output)
end
