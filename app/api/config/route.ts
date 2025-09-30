import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const vertical = searchParams.get('vertical') || 'salon'
  
  try {
    const configPath = path.join(process.cwd(), '..', '..', 'configs', `${vertical}.json`)
    
    if (!fs.existsSync(configPath)) {
      return NextResponse.json(
        { error: 'Configuration not found', vertical },
        { status: 404 }
      )
    }
    
    const configData = fs.readFileSync(configPath, 'utf8')
    const config = JSON.parse(configData)
    
    return NextResponse.json(config, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  } catch (error) {
    console.error('Config loading error:', error)
    return NextResponse.json(
      { error: 'Failed to load configuration', vertical },
      { status: 500 }
    )
  }
}