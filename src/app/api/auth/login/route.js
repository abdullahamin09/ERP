import dbConnect from "@/lib/mongodb";
import User from "@/models/user";
import bcrypt from "bcryptjs";
import { generateToken } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req) {
    await dbConnect();

    const { identifier, password } = await req.json();

    // identifier can be username OR email
    const user = await User.findOne({
        $or: [
            { email: identifier },
            { username: identifier }
        ],
    });

    if (!user) {
        return NextResponse.json(
            { message: "Invalid credentials" },
            { status: 400 }
        );
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return NextResponse.json(
            { message: "Invalid credentials" },
            { status: 400 }
        );
    }

    const token = generateToken(user);

    return NextResponse.json({ token });
}
