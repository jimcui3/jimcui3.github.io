require "date"
require "json"
require "net/http"
require "time"
require "uri"
require "yaml"

settings = YAML.safe_load_file("_config.yml", aliases: true).fetch("analytics").fetch("goatcounter")
summary = {}
output = ARGV.fetch(0)

if settings["show_total"] || settings["show_map"]
  code = settings.fetch("code").strip
  abort "Set the GoatCounter site code in _config.yml first." unless code.match?(/\A[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\z/)
  token = ENV.fetch("GOATCOUNTER_API_TOKEN", "")
  abort "Set the read-only GOATCOUNTER_API_TOKEN secret first." if token.empty?

  host = "#{code}.goatcounter.com"
  get_stats = lambda do |endpoint, params|
    uri = URI::HTTPS.build(host: host, path: "/api/v0/stats/#{endpoint}", query: URI.encode_www_form(params))
    request = Net::HTTP::Get.new(uri)
    request["Authorization"] = "Bearer #{token}"
    request["Accept"] = "application/json"
    response = Net::HTTP.start(host, 443, use_ssl: true, open_timeout: 10, read_timeout: 30) do |connection|
      connection.request(request)
    end
    abort "GoatCounter #{endpoint} returned HTTP #{response.code}." unless response.is_a?(Net::HTTPSuccess)
    JSON.parse(response.body)
  end

  # Export complete UTC days. The API accepts an inclusive end hour.
  day = Time.now.utc.to_date
  end_hour = Time.utc(day.year, day.month, day.day) - 3600
  if settings["show_total"]
    totals = get_stats.call("total", start: "2019-01-01T00:00:00Z", end: end_hour.iso8601)
    summary["total_visits"] = totals.fetch("total") - totals.fetch("total_events", 0)
  end

  if settings["show_map"]
    start_day = day - 30
    start_hour = Time.utc(start_day.year, start_day.month, start_day.day)
    counts = Hash.new(0)
    offset = 0
    loop do
      result = get_stats.call("locations", start: start_hour.iso8601, end: end_hour.iso8601, limit: 100, offset: offset)
      rows = result.fetch("stats")
      break if rows.empty?

      rows.each do |row|
        code = row.fetch("id", "").split("-").first.to_s.upcase
        visits = row.fetch("count")
        counts[code] += visits if code.match?(/\A[A-Z]{2}\z/) && code != "ZZ" && visits.positive?
      end
      break unless result["more"]
      offset += rows.length
    end
    summary["countries"] = counts.sort_by { |code, visits| [-visits, code] }.map do |code, visits|
      { "code" => code, "visits" => visits }
    end
    summary["countries_through"] = (day - 1).iso8601
  end
end

File.write(output, JSON.generate(summary) + "\n")
