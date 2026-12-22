Pod::Spec.new do |s|
  s.name           = 'OvisphereHealth'
  s.version        = '1.0.0'
  s.summary        = 'Read-only HealthKit bridge for Ovisphere'
  s.description    = 'Reads steps, sleep, heart rate and exercise from HealthKit. No write access.'
  s.author         = 'Ovisphere'
  s.homepage       = 'https://ovisphere.pages.dev'
  s.license        = { :type => 'MIT' }
  s.platforms      = { :ios => '16.4' }
  s.source         = { :git => 'https://example.invalid/ovisphere-health.git', :tag => s.version.to_s }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.frameworks     = 'HealthKit'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
  s.source_files = '**/*.{h,m,swift}'
end
