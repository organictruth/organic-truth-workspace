Pod::Spec.new do |s|
  s.name           = 'OtPendingLink'
  s.version        = '0.6.12'
  s.summary        = 'Reads a launch URL captured before JavaScript starts.'
  s.description    = 'Android stores an early VIEW intent here. iOS returns null because Linking already delivers the launch URL.'
  s.license        = 'MIT'
  s.author         = 'Organic Truth'
  s.homepage       = 'https://organictruth.shop'
  s.platforms      = { :ios => '15.1' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
  s.source_files = '**/*.{h,m,mm,swift,hpp,cpp}'
end
